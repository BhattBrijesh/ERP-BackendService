const ApiError = require('@/common/utils/apierror');
const { sendSuccess, sendError } = require('@/services/response.service');
const queryService = require('@/services/query.service');
const otpService = require('@/services/otp.service');
const { default: next } = require('ajv/dist/vocabularies/next');
const { branchService } = require('@/services/branch.service');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');
const crypto = require('crypto');
const { validator } = require('@/validators/validator');
const authService = require('@/services/auth.service');
const { buildInstituteWhere } = require('@/common/utils/scopefilterbyrole');
const {
  institutionWelcomeEmail,
} = require('@/common/utils/helper/mailFormate/InstitutionWelcomeemail');

async function createInstitution(req, res, next) {
  try {
    const body = req.body;
    const code = body.code.trim().toUpperCase();

    const existing = await queryService.findFirst('institution', { code });

    if (existing) {
      throw ApiError.conflict(
        'DUPLICATE_CODE',
        existing?.status !== 'ACTIVE'
          ? `Institution code already exists with status ${existing?.status}. Please contact support to update it.`
          : 'Institution code already exists'
      );
    }

    const tenantId = req.user?.tenantId ? String(req.user.tenantId) : null;

    const payload = buildUpdateData('createInstitution', body, {
      exclude: ['countryCode', 'role'], // these go to auth service
      extra: {
        code,
        status: 'ACTIVE',
        createdBy: req.user?.id,
        updatedBy: req.user?.id,
        ...(tenantId && { tenantId }),
      },
    });

    const prisma = queryService.getPrisma();
    const authorization = req.headers.authorization;

    let authResponse;
    let institution;

    try {
      institution = await prisma.$transaction(async (tx) => {
        const createdInstitution = await queryService.create('institution', payload, {}, tx);

        const userPayload = {
          fullname: body.contactPersonName,
          email: body.contactPersonEmail,
          mobileNumber: body.contactPersonNumber,
          role: body.role,
          countryCode: body.countryCode,
          tenantId: req.user.tenantId,
        };

        try {
          authResponse = await authService.createUser(userPayload, authorization);
        } catch (err) {
          const message =
            err.response?.data?.message || 'Unable to communicate with authentication service';
          throw ApiError.badRequest('AUTH_USER_CREATION_FAILED', message);
        }

        await queryService.create(
          'userEmployeeLink',
          {
            userId: authResponse.data.id,
            institutionId: createdInstitution.id,
            relatedId: createdInstitution.id,
            relationshipType: 'admin',
            createdBy: req.user?.id,
            updatedBy: req.user?.id,
          },
          {},
          tx
        );

        return createdInstitution;
      });
    } catch (err) {
      throw err instanceof ApiError
        ? err
        : ApiError.internal(
            'INSTITUTION_CREATION_FAILED',
            err.message || 'Failed to create institution'
          );
    }

    const data = validator.validate('institutionResponse', institution);

    const welcomeTemplate = {
      name: body.contactPersonName,
    };

    await otpService.sendEmail({
      to: body.email,
      subject: `Welcome ${body.contactPersonName || 'User'} to the Zyenvero`,
      html: institutionWelcomeEmail(welcomeTemplate),
    });

    return sendSuccess(res, 201, 'Institution created successfully', {
      ...data,
      user: authResponse.data,
    });
  } catch (error) {
    next(error);
  }
}
// eg: /api/v1/institutions/:id
async function getInstitution(req, res, next) {
  try {
    const { id } = req.params;

    const institution = await queryService.findFirst(
      'institution',
      { id },
      {
        include: {
          branches: { where: { isMainBranch: true }, take: 1 },
        },
      }
    );

    if (!institution) {
      throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found');
    }

    const isSuperAdmin = req.user?.role?.toUpperCase() === 'SUPERADMIN';
    const isActive = institution.status?.toUpperCase() === 'ACTIVE';

    if (!isSuperAdmin && !isActive) {
      return sendSuccess(res, 200, 'Institution InActive', {});
    }

    const data = validator.validate('institutionResponse', institution);
    return sendSuccess(res, 200, 'Institution fetched successfully', data);
  } catch (error) {
    next(error);
  }
}

async function updateInstitution(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body;

    const existing = await queryService.findFirst('institution', { id });
    if (!existing) {
      throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found');
    }

    // Handle code uniqueness only when code is being changed
    let normalizedCode;
    if (body.code !== undefined) {
      normalizedCode = body.code.trim().toUpperCase();

      if (normalizedCode !== existing.code) {
        const duplicate = await queryService.findFirst('institution', {
          code: normalizedCode,
        });
        if (duplicate && duplicate.id !== id) {
          throw ApiError.conflict('DUPLICATE_CODE', 'Institution code already exists');
        }
      }
    }

    const userId = req.user?.id ?? 'system';

    const extra = {
      updatedBy: userId,
    };

    // Only set code when it was provided
    if (normalizedCode !== undefined) {
      extra.code = normalizedCode;
    }

    // Safely lowercase emails if present
    if (body.email !== undefined) {
      extra.email = body.email.trim().toLowerCase();
    }
    if (body.contactPersonEmail !== undefined) {
      extra.contactPersonEmail = body.contactPersonEmail.trim().toLowerCase();
    }

    const payload = buildUpdateData('updateInstitution', body, {
      exclude: ['type', 'mainBranchName', 'branchCode', 'role', 'countryCode'],
      extra,
    });

    const institution = await queryService.update('institution', { id }, payload, {});

    const data = validator.validate('institutionResponse', institution);

    return sendSuccess(res, 200, 'Institution updated successfully', data);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/institutions/:id
 */
async function getInstitution(req, res, next) {
  try {
    const { id } = req.params;

    const scopeWhere = buildInstituteWhere(req);

    const institution = await queryService.findFirst(
      'institution',
      {
        id,
        ...scopeWhere, // ← RBAC
      },
      {
        include: {
          branches: { where: { isMainBranch: true }, take: 1 },
        },
      }
    );

    if (!institution) {
      throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found or inactive');
    }

    const data = validator.validate('institutionResponse', institution);
    return sendSuccess(res, 200, 'Institution fetched successfully', data);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/institutions
 */
async function listInstitutions(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit ?? '20', 10) || 20));
    const skip = (page - 1) * limit;

    const ALLOWED_STATUSES = ['ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED'];

    // 1. Security filter
    const scopeWhere = buildInstituteWhere(req);

    // 2. Base filters (scope + search) — used for status overview

    // 2. Base filters (scope + search) — used for status overview
    const baseWhere = {
      ...scopeWhere,
    };

    if (req.query.search) {
      const term = req.query.search.trim();
      if (term) {
        baseWhere.OR = [{ name: { contains: term } }, { code: { contains: term } }];
      }
    }

    // 3. Full where (base + optional status filter)
    const where = { ...baseWhere };

    if (req.query.status) {
      const status = String(req.query.status).toUpperCase();
      if (!ALLOWED_STATUSES.includes(status)) {
        throw ApiError.badRequest(
          'INVALID_STATUS',
          `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`
        );
      }
      where.status = status;
    }

    const prisma = queryService.getPrisma();

    const [items, total, statusGroups] = await Promise.all([
      queryService.findAll(
        'institution',
        where,
        {
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
          include: { branches: true },
        }
        // { include: { branches: true } }
      ),
      queryService.count('institution', where),
      prisma.institution.groupBy({
        by: ['status'],
        where: baseWhere, // no status filter → full overview
        _count: { status: true },
      }),
    ]);

    const statusBreakdown = ALLOWED_STATUSES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    statusGroups.forEach((g) => {
      statusBreakdown[g.status] = g._count.status;
    });

    return sendSuccess(res, 200, 'Institutions fetched successfully', {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        totalInstitutionsOverview: statusBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/institutions/:id/overview
 */
async function getInstitutionOverview(req, res, next) {
  try {
    const { id } = req.params;

    const scopeWhere = buildInstituteWhere(req);

    const institution = await queryService.findFirst(
      'institution',
      {
        id,
        ...scopeWhere, // ← RBAC
      },
      {
        include: {
          branches: {
            orderBy: [{ isMainBranch: 'desc' }, { createdAt: 'asc' }],
            include: { _count: { select: { students: true } } },
          },
        },
      }
    );

    if (!institution) {
      throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found');
    }

    const isSuperAdmin = req.user?.role?.toUpperCase() === 'SUPERADMIN';
    const isActive = institution.status?.toUpperCase() === 'ACTIVE';

    if (!isSuperAdmin && !isActive) {
      return sendSuccess(res, 200, 'Institution InActive', {});
    }

    const { branches, ...institutionData } = institution;

    const totalBranches = branches.length;
    const activeBranches = branches.filter((b) => b.status === 'ACTIVE').length;
    const totalStudents = branches.reduce((sum, b) => sum + b._count.students, 0);

    const data = validator.validate('institutionOverviewResponse', {
      institution: institutionData,
      overview: {
        totalBranches,
        activeBranches,
        inactiveBranches: totalBranches - activeBranches,
        totalStudents,
      },
      branches: branches.map(({ _count, ...branch }) => ({
        ...branch,
        studentCount: _count.students,
      })),
    });

    return sendSuccess(res, 200, 'Institution overview fetched successfully', data);
  } catch (error) {
    next(error);
  }
}

async function updateInstitutionStatus(req, res, next) {
  try {
    const { id } = req.params;
    const status = req.body.status.toUpperCase();

    const existing = await queryService.findFirst('institution', { id });
    if (!existing) {
      throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found');
    }

    if (existing.status === status) {
      throw ApiError.badRequest('STATUS_UNCHANGED', `Institution is already ${status}`);
    }

    const institution = await queryService.update(
      'institution',
      { id },
      {
        status,
        updatedBy: req.user?.id,
      }
    );

    const data = validator.validate('institutionResponse', institution);

    return sendSuccess(res, 200, `Institution status updated to ${status} successfully`, data);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createInstitution,
  getInstitution,
  updateInstitution,
  listInstitutions,
  getInstitutionOverview,
  updateInstitutionStatus,
};
