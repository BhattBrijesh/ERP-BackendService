const queryService = require('@/services/query.service');
const responseService = require('@/services/response.service');
const ApiError = require('@/common/utils/apierror');
const { validator } = require('@/validators/validator');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');
const { generateCode } = require('@/common/utils/generatecode');
const { TABLES } = require('@/config/table.config');
const { buildClassWhere } = require('@/common/utils/scopefilterbyrole');

const { User_Employee_Link } = TABLES;
const TABLE = 'classes';

async function createClass(req, res, next) {
  const { institutionId, branchId, employeeId, academicSessionId } = req.body;

  const body = req.body;

  try {
    const institution = await queryService.findFirst('institution', { id: institutionId });
    if (!institution) {
      throw ApiError.notFound(
        'INSTITUTE_NOT_FOUND',
        'No institution found with the provided institutionId'
      );
    }

    const branch = await queryService.findFirst('branch', {
      id: branchId,
      institutionId,
      status: 'ACTIVE',
    });
    if (!branch) {
      throw ApiError.notFound(
        'BRANCH_NOT_FOUND',
        'No active branch found with the provided branchId in this institution'
      );
    }

    const employee = await queryService.findFirst('employee', {
      id: employeeId,
      branchId,
    });
    if (!employee) {
      throw ApiError.notFound(
        'EMPLOYEE_NOT_FOUND',
        'No employee found with the provided employeeId in this branch'
      );
    }

    if (academicSessionId) {
      const session = await queryService.findFirst('academicSession', {
        id: academicSessionId,
        branchId,
      });
      if (!session) {
        throw ApiError.notFound(
          'ACADEMIC_SESSION_NOT_FOUND',
          'No academic session found with the provided academicSessionId in this branch'
        );
      }
    }

    const link = await queryService.findFirst('userEmployeeLink', {
      employeeId: body.employeeId,
      institutionId: body.institutionId,
    });
    if (!link) {
      throw ApiError.notFound(
        'LINK_NOT_FOUND',
        'No user-employee link found for this employee and institution'
      );
    }

    if (!body.code) {
      const code = await generateCode(body.name, body.sectionName, TABLE,branchId);
      body.code = code;
    }

    const existingCode = await queryService.findFirst(TABLE, {
      institutionId,
      branchId,
      code: body.code.trim(),
    });
    if (existingCode) {
      throw ApiError.conflict(
        'DUPLICATE_CLASS_CODE',
        'A class with this code already exists for this branch'
      );
    }

    const userId = req.user?.id ?? 'system';
    const data = buildUpdateData('createClass', body, {
      transforms: {
        rollNumberAdded: (v) => (v ? v.toUpperCase() : null),
      },
      extra: { createdBy: userId, updatedBy: userId },
    });

    if (!academicSessionId) data.academicSessionId = null;

    const cls = await queryService.create(TABLE, data);

    await queryService.update(
      User_Employee_Link,
      { id: link.id },
      {
        relatedId: cls.id,
        updatedAt: new Date(),
        updatedBy: userId,
      }
    );

    return responseService.sendSuccess(
      res,
      201,
      'Class created successfully',
      validator.validate('classResponseSchema', cls)
    );
  } catch (err) {
    next(err);
  }
}

async function getClassById(req, res, next) {
  try {
    const scopeWhere = buildClassWhere(req.auth);

    const cls = await queryService.findFirst(
      TABLE,
      {
        id: req.params.id,
        ...scopeWhere,               // ← security
      },
      {
        include: {
          institution: true,
          branch: true,
          academicSession: true,
        },
      }
    );

    if (!cls) {
      return res.status(404).json({
        error: `Class with id ${req.params.id} not found`,
      });
    }

    return responseService.sendSuccess(
      res,
      200,
      'Class fetched successfully',
      validator.validate('classResponseSchema', cls)
    );
  } catch (err) {
    next(err);
  }
}


async function listClasses(req, res, next) {
  try {
    const { institutionId, branchId, programId, page = 1, pageSize = 20 } = req.query;

    // 1. Security filter first
    const scopeWhere = buildClassWhere(req.auth);

    const where = {
      ...scopeWhere,
      ...(institutionId && { institutionId }),
      ...(branchId && { branchId }),
      ...(programId && { programId }),
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSizeNum = Math.min(200, Math.max(1, Number(pageSize) || 20));
    const skip = (pageNum - 1) * pageSizeNum;
    const take = pageSizeNum;

    const [items, total] = await Promise.all([
      queryService.findAll(TABLE, where, {
        skip,
        take,
        orderBy: { updatedAt: 'desc' },
        include: {
          institution: true,
          branch: true,
          academicSession: true,
          employee: true,
        },
      }),
      queryService.count(TABLE, where),
    ]);

    const classList = items.map((item) =>
      validator.validate('classResponseSchema', item)
    );

    return responseService.sendSuccess(res, 200, 'Classes listed successfully', {
      items: classList,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum) || 1,
    });
  } catch (err) {
    next(err);
  }
}

async function searchClasses(req, res, next) {
  try {
    const {
      search,
      code,
      name,
      displayName,
      institutionId,
      branchId,
      programId,
      programName,
      streamId,
      streamName,
      semesterId,
      semesterName,
      sectionId,
      sectionName,
      status,
      academicSessionId,
      academicSessionCode,
      academicSessionName,
      sessionStartFrom,
      sessionStartTo,
      sessionEndFrom,
      sessionEndTo,
      page = 1,
      pageSize = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // 1. Security filter
    const scopeWhere = buildClassWhere(req.auth);

    const where = {
      ...scopeWhere,
    };

    if (code) where.code = code;
    if (institutionId) where.institutionId = institutionId;
    if (branchId) where.branchId = branchId;
    if (programId) where.programId = programId;
    if (streamId) where.streamId = streamId;
    if (semesterId) where.semesterId = semesterId;
    if (sectionId) where.sectionId = sectionId;
    if (status) where.status = status;

    if (name) where.name = { contains: name };
    if (displayName) where.displayName = { contains: displayName };
    if (programName) where.programName = { contains: programName };
    if (streamName) where.streamName = { contains: streamName };
    if (semesterName) where.semesterName = { contains: semesterName };
    if (sectionName) where.sectionName = { contains: sectionName };

    // Academic session filters
    const sessionWhere = {};
    if (academicSessionId) sessionWhere.id = academicSessionId;
    if (academicSessionCode) sessionWhere.code = academicSessionCode;
    if (academicSessionName) sessionWhere.name = { contains: academicSessionName };

    if (sessionStartFrom) sessionWhere.startDate = { gte: new Date(sessionStartFrom) };
    if (sessionStartTo) {
      sessionWhere.startDate = {
        ...(sessionWhere.startDate || {}),
        lte: new Date(sessionStartTo),
      };
    }
    if (sessionEndFrom) sessionWhere.endDate = { gte: new Date(sessionEndFrom) };
    if (sessionEndTo) {
      sessionWhere.endDate = {
        ...(sessionWhere.endDate || {}),
        lte: new Date(sessionEndTo),
      };
    }

    if (Object.keys(sessionWhere).length) {
      where.academicSession = sessionWhere;
    }

    if (search) {
      where.OR = [
        { code: { contains: search } },
        { name: { contains: search } },
        { displayName: { contains: search } },
        { programName: { contains: search } },
        { streamName: { contains: search } },
        { semesterName: { contains: search } },
        { sectionName: { contains: search } },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSizeNum = Math.min(200, Math.max(1, Number(pageSize) || 20));
    const skip = (pageNum - 1) * pageSizeNum;
    const take = pageSizeNum;

    const safeSortBy = sortBy || 'createdAt';
    const orderBy = { [safeSortBy]: sortOrder === 'asc' ? 'asc' : 'desc' };

    const [items, total] = await Promise.all([
      queryService.findAll(TABLE, where, {
        skip,
        take,
        orderBy,
      }),
      queryService.count(TABLE, where),
    ]);

    const classList = validator.validate('classResponseSchema', items);

    return responseService.sendSuccess(res, 200, 'Classes fetched successfully', {
      items: classList,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum) || 1,
    });
  } catch (err) {
    next(err);
  }
}

async function updateClass(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body;

    const existing = await queryService.findFirst(TABLE, { id });
    if (!existing) {
      throw ApiError.notFound('CLASS_NOT_FOUND', `Class with id ${id} not found`);
    }

    const nextInstitutionId = existing.institutionId;
    const nextBranchId = body.branchId ?? existing.branchId;

    if (body.branchId !== undefined && body.branchId !== existing.branchId) {
      const branch = await queryService.findFirst('branch', {
        id: body.branchId,
        institutionId: nextInstitutionId,
        status: 'ACTIVE',
      });
      if (!branch) {
        throw ApiError.notFound(
          'BRANCH_NOT_FOUND',
          'No active branch found for the provided branchId in this institution'
        );
      }
    }

    const nextEmployeeId = body.employeeId ?? existing.employeeId;
    if (body.employeeId !== undefined || nextBranchId !== existing.branchId) {
      const employee = await queryService.findFirst('employee', {
        id: nextEmployeeId,
        branchId: nextBranchId,
      });
      if (!employee) {
        throw ApiError.notFound(
          'EMPLOYEE_NOT_FOUND',
          'No employee found with the provided employeeId in this branch'
        );
      }
    }

    const nextAcademicSessionId =
      body.academicSessionId !== undefined ? body.academicSessionId : existing.academicSessionId;
    if (nextAcademicSessionId !== null && nextAcademicSessionId !== undefined) {
      if (body.academicSessionId !== undefined || nextBranchId !== existing.branchId) {
        const session = await queryService.findFirst('academicSession', {
          id: nextAcademicSessionId,
          branchId: nextBranchId,
        });
        if (!session) {
          throw ApiError.notFound(
            'ACADEMIC_SESSION_NOT_FOUND',
            'No academic session found for the provided academicSessionId in this branch'
          );
        }
      }
    }

    const nextCode = body.code !== undefined ? body.code.trim() : existing.code;
    if (body.code !== undefined || nextBranchId !== existing.branchId) {
      const duplicate = await queryService.findFirst(TABLE, {
        institutionId: nextInstitutionId,
        branchId: nextBranchId,
        code: nextCode,
        NOT: { id },
      });
      if (duplicate) {
        throw ApiError.conflict(
          'DUPLICATE_CLASS_CODE',
          'A class with this code already exists for this branch'
        );
      }
    }

    const link = await queryService.findFirst('userEmployeeLink', {
      employeeId: body.employeeId,
      institutionId: nextInstitutionId,
    });
    if (!link) {
      throw ApiError.notFound(
        'LINK_NOT_FOUND',
        'No user-employee link found for this employee and institution'
      );
    }

    const userId = req.user?.id ?? 'system';
    const data = buildUpdateData('updateClass', body, {
      extra: {
        code: nextCode,
        branchId: nextBranchId,
        employeeId: nextEmployeeId,
        academicSessionId: nextAcademicSessionId,
        updatedBy: userId,
      },
    });

    data.updatedBy = userId;

    if (Object.keys(data).length === 1 && data.updatedBy) {
      throw ApiError.badRequest('NO_FIELDS_TO_UPDATE', 'No valid fields provided');
    }

    const cls = await queryService.update(TABLE, { id }, data, {
      include: {
        institution: true,
        branch: true,
        academicSession: true,
        employee: true,
      },
    });

    await queryService.update(
      User_Employee_Link,
      {
        id: link.id,
      },
      {
        relatedId: cls.id,
        updatedAt: new Date(),
        updatedBy: userId,
      }
    );

    return responseService.sendSuccess(
      res,
      200,
      'Class updated successfully',
      validator.validate('classResponseSchema', cls)
    );
  } catch (err) {
    next(err);
  }
}

async function updateClassStatus(req, res, next) {
  try {
    const status = req.body?.status?.toUpperCase();
    const cls = await queryService.update(
      TABLE,
      { id: req.params.id },
      { status, updatedBy: req.user?.id }
    );
    return responseService.sendSuccess(
      res,
      200,
      status === 'ACTIVE' ? 'Class activated successfully' : 'Class deactivated successfully',
      validator.validate('classResponseSchema', cls)
    );
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createClass,
  getClassById,
  listClasses,
  searchClasses,
  updateClass,
  updateClassStatus,
};
