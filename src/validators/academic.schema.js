const fields = {
  id: { type: 'string', minLength: 1 },
  branchId: { type: 'string', minLength: 1 },

  code: {
    type: 'string',
    minLength: 1,
    maxLength: 22,
    pattern: '^[A-Za-z0-9_-]+$',
  },
  name: { type: 'string', minLength: 1, maxLength: 100 },
  description: { type: 'string', maxLength: 255 },

  startDate: { type: 'string', format: 'date' },
  endDate: { type: 'string', format: 'date' },

  status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'ARCHIVED'] },

  dateTime: { type: 'string', format: 'date' },
};

const createAcademicSessionSchema = {
  $id: 'createAcademicSession',
  type: 'object',
  additionalProperties: false,
  required: ['branchId', 'code', 'name', 'startDate', 'endDate'],
  properties: {
    branchId: fields.branchId,
    code: fields.code,
    name: fields.name,
    description: { oneOf: [fields.description, { type: 'null' }] },
    startDate: fields.startDate,
    endDate: fields.endDate,
    status: fields.status,
  },
};

const updateAcademicSessionSchema = {
  $id: 'updateAcademicSession',
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: {
    code: fields.code,
    name: fields.name,
    description: { oneOf: [fields.description, { type: 'null' }] },
    startDate: fields.startDate,
    endDate: fields.endDate,
    status: fields.status,
  },
};

const updateAcademicSessionStatusSchema = {
  $id: 'updateAcademicSessionStatus',
  type: 'object',
  additionalProperties: false,
  required: ['status'],
  properties: {
    status: fields.status,
  },
};

const academicSessionIdParamSchema = {
  $id: 'academicSessionIdParam',
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: { id: fields.id },
};

const branchIdPathParamSchemas = {
  $id: 'academicSessionBranchIdPathParam',
  type: 'object',
  required: ['branchId'],
  additionalProperties: false,
  properties: { branchId: fields.branchId },
};

const listAcademicSessionsQuerySchema = {
  $id: 'listAcademicSessionsQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    branchId: fields.branchId,
    code: fields.code,
    name: { type: 'string', minLength: 1, maxLength: 100 },
    status: fields.status,

    // Date range filters
    startFrom: fields.dateTime,
    startTo: fields.dateTime,
    endFrom: fields.dateTime,
    endTo: fields.dateTime,

    // Free text
    search: { type: 'string', maxLength: 100 },

    page: { type: 'string', pattern: '^[1-9][0-9]*$' },
    limit: { type: 'string', pattern: '^[1-9][0-9]*$' },
    sortBy: {
      type: 'string',
      enum: ['code', 'name', 'startDate', 'endDate', 'status', 'createdAt', 'updatedAt'],
    },
    sortOrder: { type: 'string', enum: ['asc', 'desc'] },
  },
  anyOf: [{ required: ['branchId'] }],
};

const branchMiniResponseSchemas = {
  $id: 'academicSessionBranchMiniResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    institutionId: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
    type: { type: 'string', enum: ['SCHOOL', 'COLLEGE'] },
    isMainBranch: { type: 'boolean' },
    board: { type: ['string', 'null'] },
    status: { type: 'string' },
  },
};

const academicSessionResponseSchema = {
  $id: 'academicSessionResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    branchId: { type: 'string' },
    code: { type: 'string' },
    name: { type: 'string' },
    description: { type: ['string', 'null'] },
    startDate: { type: 'string' },
    endDate: { type: 'string' },
    status: { type: 'string' },
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },

    branch: {
      oneOf: [{ type: 'null' }, { $ref: 'academicSessionBranchMiniResponse' }],
    },
  },
};

module.exports = {
  createAcademicSessionSchema,
  updateAcademicSessionSchema,
  updateAcademicSessionStatusSchema,
  academicSessionIdParamSchema,
  branchIdPathParamSchemas,
  listAcademicSessionsQuerySchema,
  academicSessionResponseSchema,
  branchMiniResponseSchemas,
  fields,
};
