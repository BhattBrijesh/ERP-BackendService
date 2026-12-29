const queryService = require('@/services/query.service');
const responseService = require('@/services/response.service');
const ApiError = require('@/common/utils/apierror');
const { validator } = require('@/validators/validator');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');
const { buildAcademicSessionWhere } = require('@/common/utils/scopefilterbyrole');

const TABLE = 'academicSession';

async function createAcademicSession(req, res, next) {
  const { branchId, code, startDate, endDate } = req.body;

  try {
    const branch = await queryService.findFirst('branch', {
      id: branchId,
      status: 'ACTIVE',
    });
    if (!branch) {
      throw ApiError.notFound(
        'BRANCH_NOT_FOUND',
        'No active branch found with the provided branchId'
      );
    }

    const normalizedCode = code.trim().toUpperCase();
    const dup = await queryService.findFirst(TABLE, {
      branchId,
      code: normalizedCode,
    });
    if (dup) {
      throw ApiError.conflict(
        'DUPLICATE_SESSION_CODE',
        'An academic session with this code already exists in this branch'
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        'startDate and endDate must be valid ISO date-time strings'
      );
    }
    if (start >= end) {
      throw ApiError.badRequest('INVALID_DATE_RANGE', 'startDate must be strictly before endDate');
    }

    const userId = req.user?.id ?? 'system';
    const data = buildUpdateData('createAcademicSession', req.body, {
      extra: {
        startDate: start,
        endDate: end,
        status: req.body.status || 'ACTIVE',
        createdBy: userId,
        updatedBy: userId,
        institutionId: branch?.institutionId,
      },
    });

    const session = await queryService.create(TABLE, data, {});

    return responseService.sendSuccess(
      res,
      201,
      'Academic session created successfully',
      validator.validate('academicSessionResponse', session)
    );
  } catch (err) {
    next(err);
  }
}

async function getAcademicSession(req, res, next) {
  try {
    const scopeWhere = buildAcademicSessionWhere(req.auth);

    const session = await queryService.findFirst(TABLE, {
      id: req.params.id,
      ...scopeWhere,                    // ← RBAC
    });

    if (!session) {
      throw ApiError.notFound('ACADEMIC_SESSION_NOT_FOUND', 'Academic session not found');
    }

    return responseService.sendSuccess(
      res,
      200,
      'Academic session fetched successfully',
      validator.validate('academicSessionResponse', session)
    );
  } catch (err) {
    next(err);
  }
}

async function listAcademicSessions(req, res, next) {
  try {
    const {
      branchId,
      code,
      name,
      status,
      startFrom,
      startTo,
      endFrom,
      endTo,
      search,
      page = 1,
      limit = 20,
      sortBy = 'startDate',
      sortOrder = 'desc',
    } = req.query;

    const scopeWhere = buildAcademicSessionWhere(req.auth);

    const where = {
      ...scopeWhere,
      ...(branchId && { branchId }),
    };

    if (code) where.code = code;
    if (status) where.status = status;
    if (name) where.name = { contains: name };

    const dateFilter = {};
    if (startFrom) dateFilter.gte = new Date(startFrom);
    if (startTo) dateFilter.lte = new Date(startTo);
    if (Object.keys(dateFilter).length) where.startDate = dateFilter;

    const endFilter = {};
    if (endFrom) endFilter.gte = new Date(endFrom);
    if (endTo) endFilter.lte = new Date(endTo);
    if (Object.keys(endFilter).length) where.endDate = endFilter;

    if (search) {
      where.OR = [
        { code: { contains: search } },
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(200, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;
    const take = limitNum;

    const SORTABLE = ['code', 'name', 'startDate', 'endDate', 'status', 'createdAt', 'updatedAt'];
    const safeSortBy = SORTABLE.includes(sortBy) ? sortBy : 'startDate';
    const orderBy = { [safeSortBy]: sortOrder === 'asc' ? 'asc' : 'desc' };

    const [items, total] = await Promise.all([
      queryService.findAll(TABLE, where, {
        skip,
        take,
        orderBy,
      }),
      queryService.count(TABLE, where),
    ]);

    const formatted = items.map((s) =>
      validator.validate('academicSessionResponse', s)
    );

    return responseService.sendSuccess(res, 200, 'Academic sessions fetched successfully', {
      items: formatted,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateAcademicSession(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body;

    const existing = await queryService.findFirst(TABLE, { id });
    if (!existing) {
      throw ApiError.notFound('ACADEMIC_SESSION_NOT_FOUND', 'Academic session not found');
    }

    let normalizedCode;
    if (body.code !== undefined) {
      normalizedCode = body.code.trim().toUpperCase();
      if (normalizedCode !== existing.code) {
        const dup = await queryService.findFirst(TABLE, {
          branchId: existing.branchId,
          code: normalizedCode,
          NOT: { id },
        });
        if (dup) {
          throw ApiError.conflict(
            'DUPLICATE_SESSION_CODE',
            'An academic session with this code already exists in this branch'
          );
        }
      }
    }

    const nextStart = body.startDate !== undefined ? new Date(body.startDate) : existing.startDate;
    const nextEnd = body.endDate !== undefined ? new Date(body.endDate) : existing.endDate;

    if (isNaN(nextStart.getTime()) || isNaN(nextEnd.getTime())) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        'startDate and endDate must be valid ISO date-time strings'
      );
    }
    if (nextStart >= nextEnd) {
      throw ApiError.badRequest('INVALID_DATE_RANGE', 'startDate must be strictly before endDate');
    }

    const userId = req.user?.id ?? 'system';
    const data = {};

    if (normalizedCode !== undefined) data.code = normalizedCode;
    if (body.name !== undefined) data.name = body.name.trim();
    if (body.description !== undefined) {
      data.description = body.description ? String(body.description).trim() : null;
    }
    if (body.startDate !== undefined) data.startDate = nextStart;
    if (body.endDate !== undefined) data.endDate = nextEnd;
    if (body.status !== undefined) data.status = body.status;

    if (Object.keys(data).length === 0) {
      throw ApiError.badRequest('NO_FIELDS_TO_UPDATE', 'No valid fields provided');
    }

    data.updatedBy = userId;

    const session = await queryService.update(TABLE, { id }, data, {});

    return responseService.sendSuccess(
      res,
      200,
      'Academic session updated successfully',
      validator.validate('academicSessionResponse', session)
    );
  } catch (err) {
    next(err);
  }
}

async function updateAcademicSessionStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existing = await queryService.findFirst(TABLE, { id });
    if (!existing) {
      throw ApiError.notFound('ACADEMIC_SESSION_NOT_FOUND', 'Academic session not found');
    }

    const userId = req.user?.id ?? 'system';
    const session = await queryService.update(TABLE, { id }, { status, updatedBy: userId });

    const msg =
      status === 'ACTIVE'
        ? 'Academic session activated successfully'
        : status === 'ARCHIVED'
          ? 'Academic session archived successfully'
          : 'Academic session deactivated successfully';

    return responseService.sendSuccess(
      res,
      200,
      msg,
      validator.validate('academicSessionResponse', session)
    );
  } catch (err) {
    next(err);
  }
}

async function deleteAcademicSession(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await queryService.findFirst(TABLE, { id });
    if (!existing) {
      throw ApiError.notFound('ACADEMIC_SESSION_NOT_FOUND', 'Academic session not found');
    }

    if (existing.status === 'INACTIVE') {
      throw ApiError.badRequest('ALREADY_INACTIVE', 'Academic session is already inactive');
    }

    const userId = req.user?.id ?? 'system';
    const session = await queryService.update(
      TABLE,
      { id },
      { status: 'INACTIVE', updatedBy: userId }
    );

    return responseService.sendSuccess(
      res,
      200,
      'Academic session deactivated successfully',
      validator.validate('academicSessionResponse', session)
    );
  } catch (err) {
    next(error);
  }
}
module.exports = {
  createAcademicSession,
  getAcademicSession,
  listAcademicSessions,
  updateAcademicSession,
  updateAcademicSessionStatus,
  deleteAcademicSession,
};
