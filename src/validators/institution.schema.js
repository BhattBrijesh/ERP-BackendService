// src/validators/schemas/institution.schema.js
/**
 * AJV schemas for Institution create / update / list / params / response.
 * Matches Create Institution form + Prisma Institution + main Branch.
 *
 * Requires: ajv-formats (for format: 'email' / 'uri')
 */

const fields = {
  id: { type: 'string', minLength: 1 },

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
  role:{
    type:'string',
    minLength:1
  },
  website: {
    type: 'string',
    maxLength: 255,
    format: 'uri',
    pattern: '^https?:\\/\\/[^\\s]+$',
  },
  email: {
    type: 'string',
    format: 'email',
    maxLength: 150,
    pattern: '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$',
  },
  contactNumber: {
    type: 'string',
    pattern: '^\\+?[0-9]{10}$',
    errorUnit: 'digit',
  },
  countryCode: {
    type: 'string',
    minLength: 1,
    maxLength: 10,
    pattern: '^\\+?[0-9]{1,4}$', // e.g. "+91", "91", "1"
    description: 'Country calling code, required alongside mobileNumber',
  },
  logoUrl: {
    type: 'string',
    maxLength: 500,
    format: 'uri',
    pattern: '^https?:\\/\\/[^\\s]+$',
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
  mainBranchName: {
    type: 'string',
    minLength: 1,
    maxLength: 200,
  },
  branchCode: {
    type: 'string',
    minLength: 1,
    maxLength: 50,
    pattern: '^[A-Za-z0-9_-]+$',
  },
  address: { type: 'string', minLength: 1, maxLength: 500 },
  state: { type: 'string', minLength: 1, maxLength: 100 },
  city: { type: 'string', minLength: 1, maxLength: 100 },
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
  status: {
    type: 'string',
    // enum: ['ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED'],
  },
};

/* =========================================================================
 * CREATE
 * ========================================================================= */
const createInstitutionSchema = {
  $id: 'createInstitution',
  type: 'object',
  additionalProperties: false,
  required: [
    'name',
    'code',
    'email',
    'contactNumber',
    'contactPersonName',
    'contactPersonEmail',
    'role'
  ],
  properties: {
    name: fields.name,
    code: fields.code,
    website: { oneOf: [fields.website, { type: 'null' }] },
    logoUrl: { oneOf: [fields.logoUrl, { type: 'null' }] },
    email: fields.email,
    contactNumber: fields.contactNumber,
    type: fields.type,
    role:fields.role,
    board: { oneOf: [fields.board, { type: 'null' }] },
    mainBranchName: fields.mainBranchName,
    branchCode: fields.branchCode,
    address: fields.address,
    state: fields.state,
    city: fields.city,
    pinCode: fields.pinCode,
    contactPersonName: fields.contactPersonName,
    contactPersonEmail: fields.contactPersonEmail,
    contactPersonNumber: fields.contactNumber,
    countryCode: fields.countryCode,
  },

  if: {
    required: ['contactPersonNumber'],
  },

  then: {
    required: ['contactPersonNumber'],
  },
  // board required when type = SCHOOL
  if: {
    properties: { type: { const: 'SCHOOL' } },
    required: ['type'],
  },
  then: { required: ['board'] },
};

/* =========================================================================
 * UPDATE
 * Note: `type`, `board`, `mainBranchName`, `branchCode` are intentionally
 * NOT part of this schema — branch updates go through the branch module.
 * ========================================================================= */
const updateInstitutionSchema = {
  $id: 'updateInstitution',
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: {
    name: fields.name,
    code: fields.code, // ✅ now updatable
    website: { oneOf: [fields.website, { type: 'null' }] },
    logoUrl: { oneOf: [fields.logoUrl, { type: 'null' }] },
    email: fields.email,
    contactNumber: fields.contactNumber,
    status: fields.status,
    address: fields.address,
    state: fields.state,
    city: fields.city,
    pinCode: fields.pinCode,
    contactPersonName: fields.contactPersonName,
    contactPersonEmail: fields.contactPersonEmail,
    contactPersonNumber: fields.contactNumber,
  },
  if: {
    properties: { type: { const: 'SCHOOL' } },
    required: ['type'],
  },
  then: { required: ['board'] },
};

const updateInstitutionStatusSchema = {
  $id: 'updateInstitutionStatus',
  type: 'object',
  required: ['status'],
  additionalProperties: false,
  properties: {
    status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'] },
  },
};

/* =========================================================================
 * PARAMS
 * ========================================================================= */
const institutionIdParamSchema = {
  $id: 'institutionIdParam',
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: { id: fields.id },
};

/* =========================================================================
 * LIST QUERY
 * ========================================================================= */
const listInstitutionsQuerySchema = {
  $id: 'listInstitutionsQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    status: fields.status,
    page: { type: 'string', pattern: '^[1-9][0-9]*$' },
    limit: { type: 'string', pattern: '^[1-9][0-9]*$' },
    search: { type: 'string', maxLength: 100 },
  },
};

/* =========================================================================
 * RESPONSE — whitelist of fields exposed to clients
 * Use this with AJV `removeAdditional: true` OR use the builder function.
 * ========================================================================= */
const institutionMainBranchResponseSchema = {
  $id: 'institutionMainBranchResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
    type: { type: 'string', enum: ['SCHOOL', 'COLLEGE'] },
    board: { type: ['string', 'null'] },
    isMainBranch: { type: 'boolean' },
    address: { type: 'string' },
    state: { type: 'string' },
    city: { type: 'string' },
    pinCode: { type: 'string' },
    contactNumber: { type: 'string' },
    email: { type: 'string' },
    contactPersonName: { type: 'string' },
    contactPersonEmail: { type: 'string' },
    contactPersonNumber: fields.contactNumber,
  },
};

const institutionResponseSchema = {
  $id: 'institutionResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
    website: { type: ['string', 'null'] },
    logoUrl: { type: ['string', 'null'] },
    status: { type: 'string' },
    email: { type: 'string' },
    contactNumber: { type: 'string' },
    address: { type: 'string' },
    state: { type: 'string' },
    city: { type: 'string' },
    pinCode: { type: 'string' },
    contactPersonName: { type: 'string' },
    contactPersonEmail: { type: 'string' },
    contactPersonNumber: fields.contactNumber,
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },
    mainBranch: {
      oneOf: [{ type: 'null' }, { $ref: 'institutionMainBranchResponse' }],
    },
  },
};

const institutionOverviewResponseSchema = {
  $id: 'institutionOverviewResponse',
  type: 'object',
  additionalProperties: false,
  required: ['institution', 'overview', 'branches'],
  properties: {
    institution: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'name', 'code', 'status'],
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        code: { type: 'string' },
        status: fields.status,
        email: { type: 'string' },
        contactNumber: { type: 'string' },
        contactPersonName: { type: 'string' },
        contactPersonEmail: { type: 'string' },
        contactPersonNumber: fields.contactNumber,
        city: { type: 'string' },
        state: { type: 'string' },
        createdAt: { type: 'string' },
      },
    },
    overview: {
      type: 'object',
      additionalProperties: false,
      required: ['totalBranches', 'activeBranches', 'inactiveBranches', 'totalStudents'],
      properties: {
        totalBranches: { type: 'integer', minimum: 0 },
        activeBranches: { type: 'integer', minimum: 0 },
        inactiveBranches: { type: 'integer', minimum: 0 },
        totalStudents: { type: 'integer', minimum: 0 },
      },
    },
    branches: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'name', 'code', 'type', 'isMainBranch', 'status', 'studentCount'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          code: { type: 'string' },
          type: fields.type,
          isMainBranch: { type: 'boolean' },
          status: fields.status,
          city:fields.city,
          state:fields.state,
          pinCode:fields.pinCode,
          studentCount: { type: 'integer', minimum: 0 },

        },
      },
    },
  },
};

module.exports = {
  createInstitutionSchema,
  updateInstitutionSchema,
  institutionIdParamSchema,
  institutionMainBranchResponseSchema,
  institutionResponseSchema,
  listInstitutionsQuerySchema,
  fields,
  institutionOverviewResponseSchema,
  updateInstitutionStatusSchema,
};
