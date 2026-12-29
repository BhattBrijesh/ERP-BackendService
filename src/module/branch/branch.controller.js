const ApiError = require('@/common/utils/apierror');
const { sendSuccess, sendError } = require('@/services/response.service');
const queryService = require('@/services/query.service');
const { branchService } = require('@/services/branch.service');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');
const { buildInstituteWhere, buildBranchWhere } = require('@/common/utils/scopefilterbyrole');

const { validator } = require('@/validators/validator');
const CONFIG_START = 'START_FROM_SCRATCH';
const CONFIG_COPY = 'COPY_EXISTING_BRANCH';
// const { parseBranchFile } = require('@/common/utils/parsefile');

const MAX_ROWS = 500;

const TRUE_VALUES = new Set(['true', '1', 'yes', 'y']);

function normalizeRow(raw) {
  return {
    name: String(raw.name ?? '').trim(),
    code: String(raw.code ?? '')
      .trim()
      .toUpperCase(),
    type: String(raw.type ?? '')
      .trim()
      .toUpperCase(),
    board: raw.board ? String(raw.board).trim() : undefined,
    contactNumber: String(raw.contactNumber ?? '').trim(),
    email: String(raw.email ?? '').trim(),
    address: String(raw.address ?? '').trim(),
    city: String(raw.city ?? '').trim(),
    state: String(raw.state ?? '').trim(),
    pinCode: String(raw.pinCode ?? '').trim(),
    contactPersonName: String(raw.contactPersonName ?? '').trim(),
    contactPersonEmail: String(raw.contactPersonEmail ?? '').trim(),
    isMainBranch: TRUE_VALUES.has(
      String(raw.isMainBranch ?? '')
        .trim()
        .toLowerCase()
    ),
    configurationType: CONFIG_START,
  };
}

/**
 * POST /api/v1/institutions/:institutionId/branches
 * Body may include `isMainBranch: true` to create the main branch.
 */
async function createBranch(req, res, next) {
  try {
    const { institutionId } = req.body;
    const body = req.body;

    const institution = await queryService.findFirst('institution', { id: institutionId,status: 'ACTIVE' });
    if (!institution) {
      throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found or is inactive');
    }

    const code = body.code.trim().toUpperCase();

    const existingCode = await queryService.findFirst('branch', { institutionId, code });
    if (existingCode) {
      throw ApiError.conflict(
        'DUPLICATE_BRANCH_CODE',
        'Branch code already exists for this institution'
      );
    }

    const configurationType = body.configurationType || CONFIG_START;
    if (![CONFIG_START, CONFIG_COPY].includes(configurationType)) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        'configurationType must be START_FROM_SCRATCH or COPY_EXISTING_BRANCH'
      );
    }

    let sourceBranch = null;
    if (configurationType === CONFIG_COPY) {
      if (!body.sourceBranchId) {
        throw ApiError.badRequest(
          'VALIDATION_ERROR',
          'sourceBranchId is required when copying an existing branch',
          { sourceBranchId: 'Copy From is required' }
        );
      }
      sourceBranch = await queryService.findFirst('branch', {
        id: body.sourceBranchId,
        institutionId,
      });
      if (!sourceBranch) {
        throw ApiError.badRequest(
          'INVALID_SOURCE_BRANCH',
          'Source branch not found under this institution'
        );
      }
    }

    const isMainBranch = body.isMainBranch === true;

    // Only existence is needed here now — type/board no longer fall
    // back to the main branch, so a full row fetch isn't necessary.
    const existingMain = await queryService.findFirst(
      'branch',
      { institutionId, isMainBranch: true },
      { select: { id: true } }
    );

    if (isMainBranch && existingMain) {
      throw ApiError.conflict(
        'MAIN_BRANCH_EXISTS',
        'This institution already has a main branch. Deactivate or reassign before creating a new one.'
      );
    }
    if (!isMainBranch && !existingMain) {
      throw ApiError.badRequest(
        'MAIN_BRANCH_REQUIRED',
        'A main branch does not exist yet. Please mark this branch as main (isMainBranch: true) or create a main branch first.'
      );
    }

    // START_FROM_SCRATCH: type/board must come from the request directly.
    // COPY_EXISTING_BRANCH: type/board come from sourceBranch unless
    // explicitly overridden. No fallback to the institution's main
    // branch in either case.
    const type = body.type || (sourceBranch ? sourceBranch.type : undefined);
    const board =
      body.board !== undefined ? body.board : sourceBranch ? sourceBranch.board : undefined;

    if (!type) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        configurationType === CONFIG_COPY
          ? 'type could not be resolved from the source branch — provide type explicitly'
          : 'type is required when configurationType is START_FROM_SCRATCH'
      );
    }
    if (type === 'SCHOOL' && !board) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Board is required for School branches', {
        board: 'Board is required for School',
      });
    }
    body.type = type;
    body.board = board;
    body.configurationType = configurationType;
    body.code = code;

    const result = await branchService(body, institution, req);

    const data = validator.validate('branchResponse', result.branch);
    return sendSuccess(res, 201, 'Branch created successfully', data);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/institutions/:institutionId/branches
 */

async function listBranches(req, res, next) {
  try {
    const { institutionId } = req.params;
    const { page, limit, search, status } = req.query;

    // 1. Check institution is inside user's scope
    const instituteScope = buildInstituteWhere(req);

    const institution = await queryService.findFirst('institution', {
      id: institutionId,
      ...instituteScope,
    });

    if (!institution) {
      throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found');
    }

    // 2. Branch scope
    const branchScope = buildBranchWhere(req.auth);

    const where = {
      institutionId,
      ...branchScope,
    };

    if (status) {
      where.status = status.toUpperCase();
    }

    const term = search ? String(search).trim() : '';
    if (term) {
      where.OR = [
        { name: { contains: term } },
        { code: { contains: term } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page ?? '1', 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit ?? '20', 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      queryService.findAll('branch', where, {
        orderBy: [{ isMainBranch: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limitNum,
      }),
      queryService.count('branch', where),
    ]);

    const formattedItems = items.map((item) =>
      validator.validate('branchResponse', item)
    );

    return sendSuccess(res, 200, 'Branches fetched successfully', {
      items: formattedItems,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/branches/:id
 */
async function getBranch(req, res, next) {
  try {
    const { id } = req.params;

    const branchScope = buildBranchWhere(req.auth);

    const branch = await queryService.findFirst('branch', {
      id,
      ...branchScope,                    // ← RBAC
    });

    if (!branch) {
      throw ApiError.notFound('BRANCH_NOT_FOUND', 'Branch not found');
    }

    const data = validator.validate('branchResponse', branch);

    return sendSuccess(res, 200, 'Branch fetched successfully', data);
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/branches/:id
 */
async function updateBranch(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body;

    const existing = await queryService.findFirst('branch', { id });
    if (!existing) {
      throw ApiError.notFound('BRANCH_NOT_FOUND', 'Branch not found');
    }

    const nextConfigurationType = body.configurationType ?? existing.configurationType;
    const nextSourceBranchId =
      body.sourceBranchId !== undefined ? body.sourceBranchId : existing.sourceBranchId;

    let sourceBranch = null;
    if (nextConfigurationType === CONFIG_COPY) {
      if (!nextSourceBranchId) {
        throw ApiError.badRequest(
          'VALIDATION_ERROR',
          'sourceBranchId is required when configurationType is COPY_EXISTING_BRANCH',
          { sourceBranchId: 'Required for COPY_EXISTING_BRANCH' }
        );
      }
      sourceBranch = await queryService.findFirst('branch', {
        id: nextSourceBranchId,
        institutionId: existing.institutionId,
      });
      if (!sourceBranch) {
        throw ApiError.badRequest(
          'INVALID_SOURCE_BRANCH',
          'Source branch not found under this institution'
        );
      }
      if (sourceBranch.id === existing.id) {
        throw ApiError.badRequest('INVALID_SOURCE_BRANCH', 'Cannot copy a branch from itself');
      }
      body
    } else if (body.sourceBranchId !== undefined && body.sourceBranchId !== null) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        'sourceBranchId is only valid when configurationType is COPY_EXISTING_BRANCH',
        { sourceBranchId: 'Not applicable' }
      );
    }

    if (body.board === null && existing.type === 'SCHOOL') {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Board is required for School', {
        board: 'Board is required for School',
      });
    }

    const payload = buildUpdateData('updateBranch', body, {
      exclude: ['copyAcademicStructure'], 
      extra: { updatedBy: req.user?.id,board:body.type !== 'SCHOOL' ?null : existing.board  },
    });

    const result = await queryService.update('branch', { id }, payload);

    const data = validator.validate('branchResponse', result);

    return sendSuccess(res, 201, 'Branch updated successfully', data);
  } catch (error) {
    next(error); // consistent with the rest of the file
  }
}

/**
 * PATCH /api/v1/branches/:id/status
 * Body: { status: 'ACTIVE' | 'INACTIVE' }
 */
async function updateBranchStatus(req, res, next) {
  try {
    const { id } = req.params;
    const status  = req.body?.status?.toUpperCase();
    if (!['ACTIVE', 'INACTIVE'].includes(status)) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Status must be ACTIVE or INACTIVE', {
        status: 'Must be ACTIVE or INACTIVE',
      });
    }

    const existing = await queryService.findFirst('branch', { id });
    if (!existing) {
      throw ApiError.notFound('BRANCH_NOT_FOUND', 'Branch not found');
    }

    if (existing.isMainBranch && status === 'INACTIVE') {
      const prisma = queryService.getPrisma();
      const activeCount = await prisma.branch.count({
        where: { institutionId: existing.institutionId, status: 'ACTIVE' },
      });
      if (activeCount <= 1) {
        throw ApiError.badRequest(
          'CANNOT_DEACTIVATE',
          'Cannot deactivate the only active branch of this institution'
        );
      }
    }

    if(existing.status === status){
      throw ApiError.badRequest(
          'CANNOT_UPDATE',
          `Cannot ${status.toLowerCase()} the branch because it's already ${status.toLowerCase()}`
        );
    }

    const branch = await queryService.update('branch', { id }, { status, updatedBy: req.user?.id });

    const data = validator.validate('branchResponse', branch);

    return sendSuccess(
      res,
      201,
      status === 'ACTIVE' ? 'Branch activated successfully' : 'Branch deactivated successfully',
      data
    );
  } catch (error) {
    next(error);
  }
}

// TO-DO: Implement bulkCreateBranches function if needed in the future.

// async function bulkCreateBranches(req, res, next) {
//   try {
//     const { institutionId } = req.params;

//     const institution = await queryService.findFirst('institution', { id: institutionId });
//     if (!institution) {
//       throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found');
//     }

//     if (!req.file) {
//       throw ApiError.badRequest('FILE_REQUIRED', 'A CSV or Excel file is required (field name: "file")');
//     }

//     const rows = parseBranchFile(req.file);
//     if (rows.length === 0) {
//       throw ApiError.badRequest('EMPTY_FILE', 'The uploaded file has no data rows');
//     }
//     if (rows.length > MAX_ROWS) {
//       throw ApiError.badRequest('TOO_MANY_ROWS', `Bulk upload is limited to ${MAX_ROWS} rows per file`);
//     }

//     const created = [];
//     const errors = [];

//     // Sequential, not parallel: each row's duplicate-code and
//     // main-branch checks must see the effects of prior rows in this
//     // same batch (e.g. row 3 shouldn't be able to reuse a code row 1
//     // just took, and only one row in the whole file can become main).
//     for (let i = 0; i < rows.length; i++) {
//       const rowNumber = i + 2; // header is row 1
//       const raw = rows[i];

//       try {
//         const body = normalizeRow(raw);

//         const { valid, errors: schemaErrors, data: validatedBody } = validator.validatePayload(
//           'createBranch',
//           body
//         );
//         if (!valid) {
//           const messages = schemaErrors.map((e) => `${e.instancePath || e.params?.missingProperty || ''} ${e.message}`.trim());
//           throw ApiError.badRequest('VALIDATION_ERROR', messages.join('; '));
//         }

//         const existingCode = await queryService.findFirst('branch', {
//           institutionId,
//           code: validatedBody.code,
//         });
//         if (existingCode) {
//           throw ApiError.conflict('DUPLICATE_BRANCH_CODE', `Branch code "${validatedBody.code}" already exists`);
//         }

//         const existingMain = await queryService.findFirst(
//           'branch',
//           { institutionId, isMainBranch: true },
//           { select: { id: true } }
//         );

//         if (validatedBody.isMainBranch && existingMain) {
//           throw ApiError.conflict(
//             'MAIN_BRANCH_EXISTS',
//             'This institution already has a main branch'
//           );
//         }
//         if (!validatedBody.isMainBranch && !existingMain) {
//           throw ApiError.badRequest(
//             'MAIN_BRANCH_REQUIRED',
//             'No main branch exists yet — mark exactly one row as the main branch first'
//           );
//         }

//         if (!validatedBody.type) {
//           throw ApiError.badRequest('VALIDATION_ERROR', 'type is required');
//         }
//         if (validatedBody.type === 'SCHOOL' && !validatedBody.board) {
//           throw ApiError.badRequest('VALIDATION_ERROR', 'board is required for School branches');
//         }

//         const result = await branchService(validatedBody, institution, req, {
//           code: validatedBody.code,
//           configurationType: CONFIG_START,
//           sourceBranch: null,
//           isMainBranch: validatedBody.isMainBranch,
//           type: validatedBody.type,
//           board: validatedBody.board,
//         });

//         created.push({ row: rowNumber, code: validatedBody.code, id: result.branch.id });
//       } catch (rowErr) {
//         errors.push({
//           row: rowNumber,
//           code: raw.code ?? null,
//           message: rowErr.message || 'Unknown error',
//         });
//       }
//     }

//     return sendSuccess(res, 200, 'Bulk branch upload processed', {
//       totalRows: rows.length,
//       createdCount: created.length,
//       failedCount: errors.length,
//       created,
//       errors,
//     });
//   } catch (error) {
//     next(error);
//   }
// }

module.exports = {
  createBranch,
  listBranches,
  getBranch,
  updateBranch,
  updateBranchStatus,
  // bulkCreateBranches
};
