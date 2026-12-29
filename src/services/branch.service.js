const ApiError = require('@/common/utils/apierror');
const queryService = require('@/services/query.service');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');

const CONFIG_START = 'START_FROM_SCRATCH';
const CONFIG_COPY = 'COPY_EXISTING_BRANCH';

const branchService = async (body, institution, req) => {
  try {
    const institutionId = institution.id;

    if (!body.type) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'type is required');
    }
    if (body.type === 'SCHOOL' && !body.board) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Board is required for School branches', {
        board: 'Board is required for School',
      });
    }

    const data = buildUpdateData('createBranch', body, {
      transforms: {
        email: (v) => v.toLowerCase(),
      },
      extra: {
        createdBy: req.user?.id,
        updatedBy: req.user?.id,
        institutionId,
      },
    });

    const prisma = queryService.getPrisma();

    return prisma.$transaction(async (tx) => {
      const branch = await queryService.create('branch', data, {}, tx);
      return { branch };
    });
  } catch (error) {
    throw error;
  }
};

module.exports = {
  branchService,
  CONFIG_START,
  CONFIG_COPY,
};
