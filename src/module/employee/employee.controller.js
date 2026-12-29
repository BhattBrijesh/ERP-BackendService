const { Prisma } = require('@prisma/client');
const queryService = require('@/services/query.service');
const { validator } = require('@/validators/validator');
const responseService = require('@/services/response.service');
const ApiError = require('@/common/utils/apierror');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');
const { maskEmployeeForResponse } = require('@/common/utils/maskemployeedetails');
const { TABLES } = require('@/config/table.config');
const authService=require('@/services/auth.service')
const { buildEmployeeWhere } = require('@/common/utils/scopefilterbyrole');

const {EMPLOYEE,BRANCH,User_Employee_Link,}= TABLES;

async function rollbackEmployee(employeeId) {
  if (!employeeId) return;

  try {
    await queryService.remove(
      EMPLOYEE,
      {
        id: employeeId,
      }
    );
  } catch (error) {
    console.error(
      `Employee rollback failed for employeeId: ${employeeId}`,
      error
    );
  }
}

async function createEmployee(req, res, next) {
  try {
    const body = req.body;

    const createdBy = req.user?.id || 'system';

    // ----------Separate Non-Employee Fields----------------------------

    const {
      role,
      countryCode,
      relatedId,
      isActive,
      ...employeeBody
    } = body;

    // ----------Validate Branch------------------------------------------

    const branch = await queryService.findFirst(BRANCH, {
      id: employeeBody.branchId,
      status: 'ACTIVE',
    });

    if (!branch) {
      throw ApiError.notFound(
        'BRANCH_NOT_FOUND',
        'Branch not found'
      );
    }

    // ----------Check Duplicate Employee Code---------------------------

    const duplicateCode = await queryService.findFirst(EMPLOYEE, {
      employeeCode: employeeBody.employeeCode.trim(),
    });

    if (duplicateCode) {
      throw ApiError.conflict(
        'DUPLICATE_EMPLOYEE_CODE',
        'Employee code already in use'
      );
    }

    // ----------Check Duplicate Biometric Code--------------------------

    if (employeeBody.biometricCode) {
      const duplicateBiometric = await queryService.findFirst(
        EMPLOYEE,
        {
          biometricCode: employeeBody.biometricCode.trim(),
        }
      );

      if (duplicateBiometric) {
        throw ApiError.conflict(
          'DUPLICATE_BIOMETRIC_CODE',
          'Biometric code already in use'
        );
      }
    }

    // ----------Check Duplicate Bank Account----------------------------

    if (employeeBody.bankAccountNumber) {
      const duplicateAccount = await queryService.findFirst(
        EMPLOYEE,
        {
          bankAccountNumber: employeeBody.bankAccountNumber,
        }
      );

      if (duplicateAccount) {
        throw ApiError.conflict(
          'DUPLICATE_BANK_ACCOUNT',
          'Bank account number already linked to another employee'
        );
      }
    }

    // ----------Prepare Employee Data-----------------------------------

    const employeeData = buildUpdateData(
      'createEmployee',
      employeeBody,
      {
        transforms: {
          dateOfBirth: (value) => new Date(value),
          dateOfJoining: (value) => new Date(value),
          email: (value) => value.toLowerCase(),
        },

        extra: {
          institutionId: branch.institutionId,

          status: isActive
            ? 'ACTIVE'
            : 'INACTIVE',

          createdBy,
          updatedBy: createdBy,
        },
      }
    );

    // ----------Create Employee First-----------------------------------

    const employee = await queryService.create(
      EMPLOYEE,
      employeeData
    );

    // ----------Prepare Auth User Payload-------------------------------

    const userPayload = {
      fullname: employee.fullName,
      email: employee.email,
      mobileNumber: employee.contactNumber,
      role,
      countryCode,
    };

    const authorization = req.headers.authorization;

    // ----------Create User in Auth Service-----------------------------

    let authResponse;

    try {
      authResponse = await authService.createUser(
        userPayload,
        authorization
      );
    } catch (error) {

      // ----------Remove Employee if Auth Service Fails-----------------

      await rollbackEmployee(employee.id);

      const message =
        error.response?.data?.message ||
        'Unable to communicate with authentication service';

      throw ApiError.badRequest(
        'AUTH_USER_CREATION_FAILED',
        message
      );
    }

    // ----------Extract UserId from Auth Response-----------------------

    const userId =
      authResponse?.data?.id ||
      authResponse?.data?.userId ||
      authResponse?.userId ||
      authResponse?.id;

    if (!userId) {

      // ----------Remove Employee if UserId is Missing------------------

      await rollbackEmployee(employee.id);

      throw ApiError.badRequest(
        'AUTH_USER_ID_MISSING',
        'Authentication service did not return userId'
      );
    }

    // ----------Create User Employee Link-------------------------------

    try {
      await queryService.create(
        User_Employee_Link,
        {
          userId,

          employeeId: employee.id,

          institutionId: branch.institutionId,

          relatedId,

          relationshipType: role.toUpperCase(),

          status: isActive
            ? 'ACTIVE'
            : 'INACTIVE',

          createdBy,
          updatedBy: createdBy,
        }
      );
    } catch (error) {

      // ----------Remove Employee if Link Creation Fails----------------

      await rollbackEmployee(employee.id);

      throw error;
    }

    // ----------Fetch Final Employee------------------------------------

    const createdEmployee = await queryService.findFirst(
      EMPLOYEE,
      {
        id: employee.id,
      },
      {
        include: {
          branch: true,
          userLinks: true,
        },
      }
    );

    // ----------Prepare Employee Response-------------------------------

    const result = validator.validate(
      'employeeResponse',
      maskEmployeeForResponse(createdEmployee)
    );

    // ----------Send Success Response-----------------------------------

    return responseService.sendSuccess(
      res,
      201,
      'Employee created successfully',
      result
    );

  } catch (error) {
    next(error);
  }
}

async function getEmployeeById(req, res, next) {
  try {
    const scopeWhere = buildEmployeeWhere(req.auth);

    const employee = await queryService.findFirst(
      EMPLOYEE,
      {
        id: req.params.id,
        ...scopeWhere,                    // ← RBAC
      },
      { include: { branch: true, institution: true } }
    );

    if (!employee) {
      throw ApiError.notFound('EMPLOYEE_NOT_FOUND', 'Employee not found');
    }

    const result = validator.validate(
      'employeeResponse',
      maskEmployeeForResponse(employee)
    );

    return responseService.sendSuccess(
      res,
      200,
      'Employee fetched successfully',
      result
    );
  } catch (err) {
    next(err);
  }
}

async function listEmployees(req, res, next) {
  try {
    const {
      branchId,
      institutionId,
      type,
      status,
      search,
      page: pageRaw,
      limit: limitRaw,
    } = req.query;

    const page = Math.max(1, parseInt(pageRaw ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(limitRaw ?? '20', 10) || 20));
    const skip = (page - 1) * limit;

    // 1. Security filter
    const scopeWhere = buildEmployeeWhere(req.auth);

    const where = {
      ...scopeWhere,
    };

    if (branchId) where.branchId = branchId;
    if (institutionId) where.institutionId = institutionId;
    if (type) where.type = type;
    if (status) where.status = status;

    if (search) {
      const term = String(search).trim();
      if (term) {
        where.OR = [
          { fullName: { contains: term } },
          { employeeCode: { contains: term } },
          { email: { contains: term } },
          { contactNumber: { contains: term } },
        ];
      }
    }

    const [items, total] = await Promise.all([
      queryService.findAll(EMPLOYEE, where, {
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { branch: true },
      }),
      queryService.count(EMPLOYEE, where),
    ]);

    const result = items.map((item) =>
      validator.validate('employeeResponse', maskEmployeeForResponse(item))
    );

    return responseService.sendSuccess(res, 200, 'Employees fetched successfully', {
      items: result,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}


async function updateEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body;

    const existing =
      req.existingEmployee ?? (await queryService.findFirst(EMPLOYEE, { id }));
    if (!existing) {
      throw ApiError.notFound('EMPLOYEE_NOT_FOUND', 'Employee not found');
    }
    if (body.terminationDate !== undefined || body.terminationReason !== undefined) {
      const nextDate =
        body.terminationDate !== undefined ? body.terminationDate : existing.terminationDate;
      const nextReason =
        body.terminationReason !== undefined ? body.terminationReason : existing.terminationReason;
    
      if (Boolean(nextDate) !== Boolean(nextReason)) {
        throw ApiError.badRequest(
          'INVALID_TERMINATION',
          'Termination date and reason must be provided together'
        );
      }
    
      const joiningDate =
        body.dateOfJoining !== undefined ? body.dateOfJoining : existing.dateOfJoining;
    
      if (nextDate && joiningDate && new Date(nextDate) < new Date(joiningDate)) {
        throw ApiError.badRequest(
          'INVALID_TERMINATION_DATE',
          'Termination date cannot be before date of joining'
        );
      }
    }
    if (
      body.bankAccountNumber !== undefined &&
      body.bankAccountNumber !== null &&
      body.bankAccountNumber !== existing.bankAccountNumber
    ) {
      const duplicateAccount = await queryService.findFirst(EMPLOYEE, {
        bankAccountNumber: body.bankAccountNumber,
        NOT: { id },
      });
      if (duplicateAccount) {
        throw ApiError.conflict(
          'DUPLICATE_BANK_ACCOUNT',
          'Bank account number already linked to another employee'
        );
      }
    }

    const { isActive, ...employeeBody } = body;
    const actor = req.user?.id || 'system';

    const extra = { updatedBy: actor };
    if (isActive !== undefined) {
      extra.status = isActive ? 'ACTIVE' : 'INACTIVE';
    }

    const data = buildUpdateData('updateEmployee', employeeBody, {
      transforms: {
        dateOfBirth: (v) => (v ? new Date(v) : null),
        dateOfJoining: (v) => (v ? new Date(v) : null),
        terminationDate: (v) => (v ? new Date(v) : null),
        email: (v) => v.toLowerCase(),
      },
      extra,
    });

    const prisma = queryService.getPrisma();

    const employee = await prisma.$transaction(async (tx) => {
      if (Object.keys(data).length > 0) {
        try {
          await tx.employee.update({ where: { id }, data });
        } catch (err) {
          if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
            throw ApiError.conflict(
              'DUPLICATE_FIELD',
              'A unique field on this employee conflicts with an existing record'
            );
          }
          throw err;
        }
      }

      if (isActive !== undefined) {
        await tx.userEmployeeLink.updateMany({
          where: { employeeId: id },
          data: { status: isActive ? 'ACTIVE' : 'INACTIVE', updatedBy: actor },
        });
      }

      return tx.employee.findUnique({ where: { id }, include: { branch: true } });
    });

    const result = validator.validate('employeeResponse', maskEmployeeForResponse(employee));
    return responseService.sendSuccess(res, 200, 'Employee updated successfully', result);
  } catch (err) {
    next(err);
  }
}

async function updateEmployeeStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existing = await queryService.findFirst(EMPLOYEE, { id });
    if (!existing) {
      throw ApiError.notFound('EMPLOYEE_NOT_FOUND', 'Employee not found');
    }

    if (existing.status === status) {
      throw ApiError.badRequest(
        'STATUS_UNCHANGED',
        `Employee is already ${status}`
      );
    }

    const actor = req.user?.id || 'system';
    const linkStatus = status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE';

    const prisma = queryService.getPrisma();

    const employee = await prisma.$transaction(async (tx) => {
      const updated = await tx.employee.update({
        where: { id },
        data: { status, updatedBy: actor },
        include: { branch: true },
      });

      await tx.userEmployeeLink.updateMany({
        where: { employeeId: id },
        data: { status: linkStatus, updatedBy: actor },
      });

      return updated;
    });

    const result = validator.validate('employeeResponse', maskEmployeeForResponse(employee));
    return responseService.sendSuccess(res, 200, 'Employee status updated successfully', result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createEmployee,
  getEmployeeById,
  listEmployees,
  updateEmployee,
  updateEmployeeStatus,
};
