// src/validators/schemas/classesschema.js

const fields = {
  id: { type: 'string', minLength: 1 },

  institutionId: { type: 'string', minLength: 1 },
  branchId: { type: 'string', minLength: 1 },
  employeeId: { type: 'string', minLength: 1 },

  academicSessionId: { type: 'string', minLength: 1, maxLength: 200, },

  code: {
    type: 'string',
    minLength: 1,
    maxLength: 100,
    pattern: '^[A-Za-z0-9_-]+$',
  },
  rollNumberAdded: { type: 'string', minLength: 1, maxLength: 50 },
  name: {
    type: 'string',
    minLength: 1,
    maxLength: 100,
  },
  displayName: {
    type: 'string',
    minLength: 1,
    maxLength: 100,
  },

  programId: { type: 'string', minLength: 1 },
  programName: { type: 'string', minLength: 1, maxLength: 100 },

  streamId: { type: 'string', minLength: 1 },
  streamName: { type: 'string', minLength: 1, maxLength: 100 },

  semesterId: { type: 'string', minLength: 1 },
  semesterName: { type: 'string', minLength: 1, maxLength: 100 },

  sectionId: { type: 'string', minLength: 1 },
  sectionName: { type: 'string', minLength: 1, maxLength: 100 },

  status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'ARCHIVED'] },

  academicSessionCode: { type: 'string', minLength: 1, maxLength: 100 },
  academicSessionName: { type: 'string', minLength: 1, maxLength: 100 },
  rollNumberSequence: { type: 'string', minLength: 1, maxLength: 10 },

  dateTime: { type: 'string', format: 'date-time' },
};

/* =========================================================================
 * CREATE
 * ========================================================================= */
const createClassSchema = {
  $id: 'createClass',
  type: 'object',
  additionalProperties: false,
  required: [
    'name',
    'displayName',
    'institutionId',
    'branchId',
    'employeeId',
    // academicSessionId optional — Prisma field is String?
    'programId',
    'programName',
    'sectionId',
    'sectionName',
    'rollNumberAdded'
  ],
  properties: {
    code: fields.code,
    name: fields.name,
    displayName: fields.displayName,
    institutionId: fields.institutionId,
    branchId: fields.branchId,
    employeeId: fields.employeeId,
    academicSessionId: fields.academicSessionId,
    rollNumberAdded:fields.rollNumberAdded,
    programId: fields.programId,
    programName: fields.programName,
    streamId: fields.streamId,
    streamName: fields.streamName,
    semesterId: fields.semesterId,
    semesterName: fields.semesterName,
    sectionId: fields.sectionId,
    sectionName: fields.sectionName,
    status: fields.status,
    rollNumberSequence: fields.rollNumberSequence,
  },
  if: {
    properties: { rollNumberAdded: { const: 'AUTO' } },
    required: ['rollNumberAdded'],
  },
  then: {
    required: ['rollNumberSequence'],
  },
};

/* =========================================================================
 * UPDATE
 * institutionId is immutable — not exposed here.
 * academicSessionId accepts null to clear the relation.
 * ========================================================================= */
const updateClassSchema = {
  $id: 'updateClass',
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: {
    code: fields.code,
    name: fields.name,
    displayName: fields.displayName,

    branchId: fields.branchId,
    employeeId: fields.employeeId,
    academicSessionId: { type: ['string', 'null'] },
    rollNumberAdded:fields.rollNumberAdded, 

    programId: fields.programId,
    programName: fields.programName,
    streamId: fields.streamId,
    streamName: fields.streamName,
    semesterId: fields.semesterId,
    semesterName: fields.semesterName,
    sectionId: fields.sectionId,
    sectionName: fields.sectionName,
    rollNumberSequence: fields.rollNumberSequence,
    status: fields.status,
  },
};

/* =========================================================================
 * UPDATE STATUS
 * ========================================================================= */
const updateClassStatusSchema = {
  $id: 'updateClassStatus',
  type: 'object',
  additionalProperties: false,
  required: ['status'],
  properties: {
    status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'ARCHIVED'] },
  },
};

/* =========================================================================
 * PARAMS
 * ========================================================================= */
const classIdParamSchema = {
  $id: 'classIdParam',
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: { id: fields.id },
};

const classInstitutionIdPathParamSchema = {
  $id: 'classInstitutionIdPathParam',
  type: 'object',
  required: ['institutionId'],
  additionalProperties: false,
  properties: { institutionId: fields.institutionId },
};

/* =========================================================================
 * LIST QUERY
 * ========================================================================= */
const listClassesQuerySchema = {
  $id: 'listClassesQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    institutionId: fields.institutionId,
    branchId: fields.branchId,
    employeeId: fields.employeeId,
    academicSessionId: fields.academicSessionId,
    programId: fields.programId,
    streamId: fields.streamId,
    semesterId: fields.semesterId,
    sectionId: fields.sectionId,
    status: fields.status,
    page: { type: 'string', pattern: '^[1-9][0-9]*$' },
    limit: { type: 'string', pattern: '^[1-9][0-9]*$' },
    search: { type: 'string', maxLength: 100 },
  },
};

/* =========================================================================
 * SEARCH QUERY
 * ========================================================================= */
const searchClassesQuerySchema = {
  $id: 'searchClassesQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    search: { type: 'string', maxLength: 100 },

    code: fields.code,
    name: { type: 'string', minLength: 1, maxLength: 100 },
    displayName: { type: 'string', minLength: 1, maxLength: 100 },

    institutionId: fields.institutionId,
    branchId: fields.branchId,
    employeeId: fields.employeeId,

    programId: fields.programId,
    programName: fields.programName,
    streamId: fields.streamId,
    streamName: fields.streamName,
    semesterId: fields.semesterId,
    semesterName: fields.semesterName,
    sectionId: fields.sectionId,
    sectionName: fields.sectionName,

    status: fields.status,

    academicSessionId: fields.academicSessionId,
    academicSessionCode: fields.academicSessionCode,
    academicSessionName: fields.academicSessionName,

    sessionStartFrom: fields.dateTime,
    sessionStartTo: fields.dateTime,
    sessionEndFrom: fields.dateTime,
    sessionEndTo: fields.dateTime,

    page: { type: 'string', pattern: '^[1-9][0-9]*$' },
    pageSize: { type: 'string', pattern: '^[1-9][0-9]*$' },
    sortBy: {
      type: 'string',
      enum: ['code', 'name', 'displayName', 'status', 'createdAt', 'updatedAt'],
    },
    sortOrder: { type: 'string', enum: ['asc', 'desc'] },
  },
};

/* =========================================================================
 * NESTED RESPONSE SCHEMAS
 * `additionalProperties: false` makes AJV strip anything not whitelisted,
 * so audit fields, bank details, Aadhaar/PAN etc. never leak.
 * ========================================================================= */

const institutionMiniResponseSchema = {
  $id: 'institutionMiniResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
  },
};

const branchMiniResponseSchema = {
  $id: 'branchMiniResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
  },
};

const academicSessionMiniResponseSchema = {
  $id: 'academicSessionMiniResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    code: { type: 'string' },
    name: { type: 'string' },
    description: { type: ['string', 'null'] },
  },
};

const employeeMiniResponseSchema = {
  $id: 'employeeMiniResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    employeeCode: { type: 'string' },
    fullName: { type: 'string' },
  },
};

/* =========================================================================
 * CLASS RESPONSE — uses the nested sub-schemas via $ref
 * ========================================================================= */
const classResponseSchema = {
  $id: 'classResponseSchema',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: fields.id,
    code: fields.code,
    name: fields.name,
    displayName: fields.displayName,
    rollNumberAdded:fields.rollNumberAdded,
    rollNumberSequence: fields.rollNumberSequence,
    programId: fields.programId,
    programName: fields.programName,
    streamId: fields.streamId,
    streamName: fields.streamName,
    semesterId: fields.semesterId,
    semesterName: fields.semesterName,
    sectionId: fields.sectionId,  
    sectionName: fields.sectionName,
    status: fields.status,
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },

    // Whitelisted nested relations
    institution: {
      oneOf: [{ type: 'null' }, { $ref: 'institutionMiniResponse' }],
    },
    branch: {
      oneOf: [{ type: 'null' }, { $ref: 'branchMiniResponse' }],
    },
    academicSession: {
      oneOf: [{ type: 'null' }, { $ref: 'academicSessionMiniResponse' }],
    },
    employee: {
      oneOf: [{ type: 'null' }, { $ref: 'employeeMiniResponse' }],
    },
  },
};

module.exports = {
  // Request schemas
  createClassSchema,
  updateClassSchema,
  updateClassStatusSchema,
  classIdParamSchema,
  classInstitutionIdPathParamSchema,
  listClassesQuerySchema,
  searchClassesQuerySchema,

  // Response schemas
  classResponseSchema,
  institutionMiniResponseSchema,
  branchMiniResponseSchema,
  academicSessionMiniResponseSchema,
  employeeMiniResponseSchema,

  fields,
};
