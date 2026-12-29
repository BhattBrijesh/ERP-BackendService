const { type } = require('node:os');

const fields = {
  id: { type: 'string', minLength: 1 },
  institutionId: { type: 'string', minLength: 1 },
  name: {
    type: 'string',
    minLength: 1,
    maxLength: 200,
  },
  code: {
    type: 'string',
    minLength: 1,
    maxLength: 50,
    pattern: '^[A-Za-z0-9_-]+$',
  },
  contactNumber: {
    type: 'string',
    pattern: '^\\+?[0-9]{10}$',
    errorUnit: 'digit',
  },
  email: {
    type: 'string',
    format: 'email',
    maxLength: 150,
  },
  address: {
    type: 'string',
    minLength: 1,
    maxLength: 500,
  },
  city: {
    type: 'string',
    minLength: 1,
    maxLength: 100,
  },
  state: {
    type: 'string',
    minLength: 1,
    maxLength: 100,
  },
  pinCode: {
    type: 'string',
    pattern: '^[0-9]{6}$',
    errorUnit: 'digit',
  },
  contactPersonName: {
    type: 'string',
    minLength: 1,
    maxLength: 150,
  },
  contactPersonEmail: {
    type: 'string',
    format: 'email',
    maxLength: 150,
  },
  configurationType: {
    type: 'string',
    enum: ['START_FROM_SCRATCH', 'COPY_EXISTING_BRANCH'],
  },
  sourceBranchId: {
    type: 'string',
    minLength: 1,
  },
  type: {
    type: 'string',
    enum: ['SCHOOL', 'COLLEGE'],
  },
  board: {
    type: 'string',
    minLength: 1,
    maxLength: 50,
  },
  // Replaces `isActive` — matches Branch.status (InstitutionStatus enum) in the Prisma schema.
  // There is no `isActive` column on Branch; validating that field was checking something
  // that never reaches the database.
  status: {
    type: 'string',
    // enum: ['ACTIVE', 'INACTIVE'],
  },
  copyAcademicStructure: {
    type: 'boolean',
  },
  isMainBranch: {
    type: 'boolean',
    description: 'Set true to make this the main branch (only one allowed per institution)',
  },
};

const createBranchSchema = {
  $id: 'createBranch',
  type: 'object',
  required: [
    'name',
    'code',
    'type', // Branch.type has no DB default — required
    'contactNumber',
    'email',
    'address',
    'city',
    'state',
    'pinCode',
    'contactPersonName',
    'contactPersonEmail',
    'configurationType',
    'institutionId',
  ],
  additionalProperties: false,
  properties: {
    name: fields.name,
    code: fields.code,
    contactNumber: fields.contactNumber,
    email: fields.email,
    address: fields.address,
    institutionId: fields.institutionId,
    city: fields.city,
    state: fields.state,
    pinCode: fields.pinCode,
    contactPersonName: fields.contactPersonName,
    contactPersonEmail: fields.contactPersonEmail,
    configurationType: fields.configurationType,
    sourceBranchId: fields.sourceBranchId,
    type: fields.type,
    board: fields.board,
    status: fields.status,
    isMainBranch: fields.isMainBranch,
  },
  allOf: [
    {
      if: {
        properties: { configurationType: { const: 'COPY_EXISTING_BRANCH' } },
        required: ['configurationType'],
      },
      then: {
        required: ['sourceBranchId'],
      },
    },
    {
      if: {
        properties: { type: { const: 'SCHOOL' } },
        required: ['type'],
      },
      then: {
        required: ['board'],
      },
    },
  ],
};

const updateBranchSchema = {
  $id: 'updateBranch',
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: {
    name: fields.name,
    code: fields.code,
    contactNumber: fields.contactNumber,
    email: fields.email,
    address: fields.address,
    city: fields.city,
    state: fields.state,
    pinCode: fields.pinCode,
    contactPersonName: fields.contactPersonName,
    contactPersonEmail: fields.contactPersonEmail,
    configurationType: fields.configurationType,
    type: fields.type,
    board: fields.board,
    copyAcademicStructure: fields.copyAcademicStructure,
    sourceBranchId: fields.sourceBranchId,
    institutionId: fields.institutionId,
  },
  allOf: [
    {
      if: {
        properties: { configurationType: { const: 'COPY_EXISTING_BRANCH' } },
        required: ['configurationType'],
      },
      then: {
        required: ['sourceBranchId'],
      },
    },
    {
      if: {
        properties: { type: { const: 'SCHOOL' } },
        required: ['type'],
      },
      then: {
        required: ['board'],
      },
    },
  ],
};

const updateBranchStatusSchema = {
  $id: 'updateBranchStatus',
  type: 'object',
  required: ['status'],
  additionalProperties: false,
  properties: {
    status: fields.status,
  },
};

const branchIdParamSchema = {
  $id: 'branchIdParam',
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: {
    id: fields.id,
  },
};

const institutionIdPathParamSchema = {
  $id: 'institutionIdPathParam',
  type: 'object',
  required: ['institutionId'],
  additionalProperties: false,
  properties: {
    institutionId: fields.institutionId,
  },
};

const listBranchesQuerySchema = {
  $id: 'listBranchesQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    status: fields.status,
    page: {
      type: 'string',
      pattern: '^[1-9][0-9]*$',
    },
    limit: {
      type: 'string',
      pattern: '^[1-9][0-9]*$',
    },
    search: {
      type: 'string',
      maxLength: 100,
    },
  },
};

// branchschema.js — additions

const branchItemResponseSchema = {
  $id: 'branchResponse',
  type: 'object',
  properties: {
    id: { type: 'string' },
    institutionId: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
    type: fields.type,
    isMainBranch: { type: 'boolean' },
    board: { type: ['string', 'null'] },
    contactNumber: { type: 'string' },
    email: { type: 'string' },
    address: { type: 'string' },
    city: { type: 'string' },
    state: { type: 'string' },
    pinCode: { type: 'string' },
    contactPersonName: { type: 'string' },
    contactPersonEmail: { type: 'string' },
    configurationType: { type: ['string', 'null'] },
    sourceBranchId: { type: ['string', 'null'] },
    status: fields.status,
    createdAt: { type: 'string', format: 'date-time' },
    createdBy: { type: 'string' },
    updatedAt: { type: 'string', format: 'date-time' },
    updatedBy: { type: 'string' },
  },
  required: ['id', 'institutionId', 'name', 'code', 'type', 'status'],
};

const listBranchesResponseSchema = {
  $id: 'listBranchesResponse',
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    message: { type: 'string' },
    data: {
      type: 'object',
      properties: {
        items: { type: 'array', items: branchItemResponseSchema },
        meta: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1 },
            limit: { type: 'integer', minimum: 1 },
            total: { type: 'integer', minimum: 0 },
            totalPages: { type: 'integer', minimum: 1 },
          },
          required: ['page', 'limit', 'total', 'totalPages'],
        },
      },
      required: ['items', 'meta'],
    },
  },
  required: ['success', 'message', 'data'],
};

module.exports = {
  createBranchSchema,
  updateBranchSchema,
  updateBranchStatusSchema,
  branchIdParamSchema,
  institutionIdPathParamSchema,
  listBranchesQuerySchema,
  branchItemResponseSchema,
  listBranchesResponseSchema,
};
