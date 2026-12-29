// src/validators/schemas/studentschema.js

const fields = {
  id: { type: 'string', minLength: 1 },

  // Foreign keys
  branchId: { type: 'string', minLength: 1 },
  classId: { type: 'string', minLength: 1 },
  academicSessionId: { type: 'string', minLength: 1 },

  // Identity
  fullName: { type: 'string', minLength: 1, maxLength: 150 },
  admissionNo: { type: 'string', minLength: 1, maxLength: 50 },
  admissionDate: { type: 'string', format: 'date' }, // YYYY-MM-DD
  dateOfBirth: { type: 'string', format: 'date' }, // YYYY-MM-DD
  rollNumber: { type: 'string', minLength: 1, maxLength: 15 },

  gender: { type: 'string', enum: ['MALE', 'FEMALE', 'OTHER'] },
  photoUrl: { type: 'string', maxLength: 500 },
  status: {
    type: 'string',
    // enum: ['ACTIVE', 'INACTIVE', 'ALUMNI', 'TRANSFERRED'],
  },

  // Address
  addressLine1: { type: 'string', minLength: 1, maxLength: 500 },
  city: { type: 'string', minLength: 1, maxLength: 100 },
  state: { type: 'string', minLength: 1, maxLength: 100 },
  pinCode: { type: 'string', pattern: '^[0-9]{6}$', errorUnit: 'digit' },

  // Parent / guardian
  parentName: { type: 'string', minLength: 1, maxLength: 150 },
  parentContact: {
    type: 'string',
    pattern: '^\\+?[0-9]{10}$',
    errorUnit: 'digit',
  },
  parentEmail: { type: 'string', format: 'email', maxLength: 150 },
  relationship: { type: 'string', minLength: 1, maxLength: 50 },

  // Branch search identifiers
  branchCode: { type: 'string', minLength: 1, maxLength: 50 },
  branchName: { type: 'string', minLength: 1, maxLength: 150 },
  branchAddress: { type: 'string', minLength: 1, maxLength: 500 },
  branchCity: { type: 'string', minLength: 1, maxLength: 100 },
  branchState: { type: 'string', minLength: 1, maxLength: 100 },
  branchPinCode: { type: 'string', pattern: '^[0-9]{6}$', errorUnit: 'digit' },

  className: { type: 'string', minLength: 1, maxLength: 100 },
  programId: { type: 'string', minLength: 1 },
  streamId: { type: 'string', minLength: 1 },
  semesterId: { type: 'string', minLength: 1 },
  sectionId: { type: 'string', minLength: 1 },
  institutionId: {
    type: 'string',
    minLength: 1,
  },
};

/* =========================================================================
 * CREATE
 * ========================================================================= */
const createStudentSchema = {
  $id: 'createStudent',
  type: 'object',
  additionalProperties: false,
  required: [
    'branchId',
    'classId',
    'fullName',
    'dateOfBirth',
    'gender',
    'addressLine1',
    'city',
    'state',
    'pinCode',
    'parentName',
    'parentContact',
    'relationship',
    'institutionId',
  ],
  properties: {
    branchId: fields.branchId,
    classId: fields.classId,
    academicSessionId: { type: ['string', 'null'] },

    fullName: fields.fullName,
    admissionNo: fields.admissionNo,
    rollNumber: fields.rollNumber,
    admissionDate: { oneOf: [fields.admissionDate, { type: 'null' }] },
    dateOfBirth: fields.dateOfBirth,
    gender: fields.gender,
    photoUrl: { oneOf: [fields.photoUrl, { type: 'null' }] },
    status: fields.status,
    institutionId: fields.institutionId,
    addressLine1: fields.addressLine1,
    city: fields.city,
    state: fields.state,
    pinCode: fields.pinCode,

    parentName: fields.parentName,
    parentContact: fields.parentContact,
    parentEmail: { oneOf: [fields.parentEmail, { type: 'null' }] },
    relationship: fields.relationship,
  },
};

/* =========================================================================
 * UPDATE
 * ========================================================================= */
const updateStudentSchema = {
  $id: 'updateStudent',
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: {
    classId: fields.classId,
    academicSessionId: { type: ['string', 'null'] },
    branchId: fields.branchId,

    fullName: fields.fullName,
    admissionNo: fields.admissionNo,
    rollNumber: fields.rollNumber,
    admissionDate: { oneOf: [fields.admissionDate, { type: 'null' }] },
    dateOfBirth: fields.dateOfBirth,
    gender: fields.gender,
    photoUrl: { oneOf: [fields.photoUrl, { type: 'null' }] },
    status: fields.status,
    institutionId: fields.institutionId,
    addressLine1: fields.addressLine1,
    city: fields.city,
    state: fields.state,
    pinCode: fields.pinCode,

    parentName: fields.parentName,
    parentContact: fields.parentContact,
    parentEmail: { oneOf: [fields.parentEmail, { type: 'null' }] },
    relationship: fields.relationship,
  },
};

/* =========================================================================
 * STATUS
 * ========================================================================= */
const updateStudentStatusSchema = {
  $id: 'updateStudentStatus',
  type: 'object',
  additionalProperties: false,
  required: ['status'],
  properties: {
    status: fields.status,
  },
};

/* =========================================================================
 * PARAMS
 * ========================================================================= */
const studentIdParamSchema = {
  $id: 'studentIdParam',
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: { id: fields.id },
};

const branchIdPathParamSchema = {
  $id: 'branchIdPathParam',
  type: 'object',
  required: ['branchId'],
  additionalProperties: false,
  properties: { branchId: fields.branchId },
};

/* =========================================================================
 * LIST QUERY
 * ========================================================================= */
const listStudentsQuerySchema = {
  $id: 'listStudentsQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    branchCode: fields.branchCode,
    branchName: fields.branchName,
    branchAddress: fields.branchAddress,
    branchCity: fields.branchCity,
    branchState: fields.branchState,
    branchPinCode: fields.branchPinCode,

    branchId: fields.branchId,

    status: fields.status,
    gender: fields.gender,
    search: { type: 'string', maxLength: 100 },

    classId: fields.classId,
    className: fields.className,
    programId: fields.programId,
    streamId: fields.streamId,
    semesterId: fields.semesterId,
    sectionId: fields.sectionId,

    page: { type: 'string', pattern: '^[1-9][0-9]*$' },
    limit: { type: 'string', pattern: '^[1-9][0-9]*$' },
  },
  // anyOf: [
  //   { required: ['branchId'] },
  //   { required: ['branchName'] },
  //   { required: ['branchCode'] },
  //   { required: ['branchAddress'] },
  //   { required: ['branchCity'] },
  //   { required: ['branchState'] },
  //   { required: ['branchPinCode'] },
  // ],
};

/* =========================================================================
 * NESTED RESPONSE SCHEMAS
 * $id values are prefixed with `student` to avoid collision with the
 * class module's mini schemas.
 * ========================================================================= */

const classMiniResponseSchema = {
  $id: 'studentClassMiniResponse', // ✅ unique
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    code: { type: 'string' },
    name: { type: 'string' },
    displayName: { type: 'string' },
    status: { type: 'string' },
    sectionName: { type: 'string' },
  },
};

const branchMiniResponseSchema = {
  $id: 'studentBranchMiniResponse', // ✅ unique
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
    status: { type: 'string' },
  },
};

const academicSessionMiniResponseSchema = {
  $id: 'studentAcademicSessionMiniResponse', // ✅ unique
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    code: { type: 'string' },
    name: { type: 'string' },
    description: { type: ['string', 'null'] },
    branchId: { type: 'string' },
    startDate: { type: 'string' },
    endDate: { type: 'string' },
    status: { type: 'string' },
  },
};

/* =========================================================================
 * SINGLE STUDENT RESPONSE
 * ========================================================================= */
const studentResponseSchema = {
  $id: 'studentResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    branchId: { type: 'string' },
    classId: { type: 'string' },
    institutionId: fields.institutionId,
    fullName: { type: 'string' },
    admissionNo: { type: 'string' },
    rollNumber: fields.rollNumber,
    admissionDate: { type: ['string', 'null'] },
    dateOfBirth: { type: 'string' },
    gender: { type: 'string' },
    photoUrl: { type: ['string', 'null'] },
    status: { type: 'string' },

    addressLine1: { type: 'string' },
    city: { type: 'string' },
    state: { type: 'string' },
    pinCode: { type: 'string' },

    parentName: { type: 'string' },
    parentContact: { type: 'string' },
    parentEmail: { type: ['string', 'null'] },
    relationship: { type: 'string' },

    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },
    class: {
      oneOf: [{ type: 'null' }, { $ref: 'studentClassMiniResponse' }],
    },
    branch: {
      oneOf: [{ type: 'null' }, { $ref: 'studentBranchMiniResponse' }],
    },
    // academicSession: {
    //   oneOf: [{ type: 'null' }, { $ref: 'studentAcademicSessionMiniResponse' }],
    // },
  },
};

/* =========================================================================
 * LIST RESPONSE
 * ========================================================================= */
const listStudentsResponseSchema = {
  $id: 'listStudentsResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    branchId: { type: 'string' },
    classId: { type: 'string' },

    fullName: { type: 'string' },
    admissionNo: { type: 'string' },
    rollNumber: fields.rollNumber,
    admissionDate: { type: ['string', 'null'] },
    dateOfBirth: { type: 'string' },
    gender: { type: 'string' },
    photoUrl: { type: ['string', 'null'] },
    status: { type: 'string' },
    institutionId: fields.institutionId,
    addressLine1: { type: 'string' },
    city: { type: 'string' },
    state: { type: 'string' },
    pinCode: { type: 'string' },

    parentName: { type: 'string' },
    parentContact: { type: 'string' },
    parentEmail: { type: ['string', 'null'] },
    relationship: { type: 'string' },

    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },

    class: {
      oneOf: [{ type: 'null' }, { $ref: 'studentClassMiniResponse' }],
    },
    branch: {
      oneOf: [{ type: 'null' }, { $ref: 'studentBranchMiniResponse' }],
    },
    academicSession: {
      oneOf: [{ type: 'null' }, { $ref: 'studentAcademicSessionMiniResponse' }],
    },
  },
};

/* =========================================================================
 * LIST BY SESSION QUERY
 * Used by GET /students/students-by-session
 * Both `sessionId` and `academicSessionId` are accepted (aliases) — if
 * neither is provided, the controller falls back to the current ACTIVE
 * session(s) for the caller's scope. Same for `classId`.
 * ========================================================================= */
const listStudentsBySessionQuerySchema = {
  $id: 'listStudentsBySessionQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    // Optional scoping — validated against the caller's RBAC scope in controller
    branchId: fields.branchId,

    // Optional filters — both omitted => "current session, all classes"
    classId: fields.classId,
    sessionId: fields.academicSessionId,
    academicSessionId: fields.academicSessionId,

    status: fields.status,
    gender: fields.gender,
    search: { type: 'string', maxLength: 100 },

    page: { type: 'string', pattern: '^[1-9][0-9]*$' },
    limit: { type: 'string', pattern: '^[1-9][0-9]*$' },
  },
  // At most one session identifier may be sent; if both are present they
  // must refer to the same session (controller only reads `sessionId` first,
  // so this guard prevents accidental conflicting input).
  not: {
    required: ['sessionId', 'academicSessionId'],
    properties: {
      sessionId: { type: 'string' },
      academicSessionId: { type: 'string' },
    },
  },
};

module.exports = {
  createStudentSchema,
  updateStudentSchema,
  updateStudentStatusSchema,
  studentIdParamSchema,
  branchIdPathParamSchema,
  listStudentsQuerySchema,
  listStudentsBySessionQuerySchema,

  // Response schemas
  studentResponseSchema,
  listStudentsResponseSchema,

  // Nested mini schemas (registered via $ref)
  classMiniResponseSchema,
  branchMiniResponseSchema,
  academicSessionMiniResponseSchema,

  fields,
};
