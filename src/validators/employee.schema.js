const fields = {
  id: { type: 'string', minLength: 1 },
  institutionId: { type: 'string', minLength: 1 },
  branchId: { type: 'string', minLength: 1 },
  employeeCode: { type: 'string', minLength: 1, maxLength: 30 },
  biometricCode: { type: 'string', minLength: 1, maxLength: 30 },
  fullName: { type: 'string', minLength: 1, maxLength: 150 },
  type: {
    type: 'string',
  },
  designation: { type: 'string', minLength: 1, maxLength: 100 },
  department: { type: 'string', minLength: 1, maxLength: 100 },
  email: { type: 'string', format: 'email', maxLength: 150 },
  contactNumber: { type: 'string', pattern: '^\\+?[0-9]{10}$', errorUnit: 'digit' },
  gender: { type: 'string', enum: ['MALE', 'FEMALE', 'OTHER'] },
  dateOfBirth: { type: 'string', format: 'date' },
  dateOfJoining: { type: 'string', format: 'date' },
  photoUrl: { type: 'string', maxLength: 500 },
  status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED'] },
  addressLine1: { type: 'string', minLength: 1, maxLength: 500 },
  city: { type: 'string', minLength: 1, maxLength: 100 },
  state: { type: 'string', minLength: 1, maxLength: 100 },
  pinCode: { type: 'string', pattern: '^[0-9]{6}$', errorUnit: 'digit' },
  countryCode: { type: 'string', minLength: 1 },

  // Aadhaar: 12 digits, no special chars
  aadhaarNumber: {
    type: 'string',
    pattern: '^[0-9]+$',
    minLength: 12,
    maxLength: 12,
    errorUnit: 'digit',
  },

  // PAN: 10 alphanumeric, no special chars
  panNumber: {
    type: 'string',
    pattern: '^[A-Za-z0-9]+$',
    minLength: 10,
    maxLength: 10,
  },

  // UAN: 12 digits (optional)
  uanNumber: {
    type: 'string',
    pattern: '^[0-9]+$',
    minLength: 12,
    maxLength: 12,
    errorUnit: 'digit',
  },

  // EPF: alphanumeric, max 20
  epfNumber: {
    type: 'string',
    pattern: '^[A-Za-z0-9]+$',
    minLength: 1,
    maxLength: 20,
  },

  terminationDate: { type: 'string', format: 'date' },
  terminationReason: { type: 'string', minLength: 1, maxLength: 500 },

  bankAccountHolderName: { type: 'string', minLength: 1, maxLength: 150 },
  bankName: { type: 'string', minLength: 1, maxLength: 150 },

  // Bank account: 9–20 digits
  bankAccountNumber: {
    type: 'string',
    pattern: '^[0-9]+$',
    minLength: 9,
    maxLength: 20,
    errorUnit: 'digit',
  },

  // IFSC: 11 alphanumeric
  bankIfscCode: {
    type: 'string',
    pattern: '^[A-Za-z0-9]+$',
    minLength: 11,
    maxLength: 11,
  },

  bankBranchName: { type: 'string', minLength: 1, maxLength: 150 },

  role: { type: 'string', minLength: 1 },
  relatedId: { type: 'string' },
  isActive: { type: 'boolean' },
};

const createEmployeeSchema = {
  $id: 'createEmployee',
  type: 'object',
  required: [
    'branchId', 'employeeCode', 'biometricCode', 'fullName', 'type', 'designation',
    'email', 'contactNumber', 'gender',
    'addressLine1', 'city', 'state', 'pinCode',
    'aadhaarNumber', 'panNumber', 'countryCode', 'role',
  ],
  additionalProperties: false,
  properties: {
    branchId: fields.branchId,
    employeeCode: fields.employeeCode,
    biometricCode: fields.biometricCode,
    fullName: fields.fullName,
    type: fields.type,
    designation: fields.designation,
    department: fields.department,
    email: fields.email,
    contactNumber: fields.contactNumber,
    gender: fields.gender,
    dateOfBirth: fields.dateOfBirth,
    dateOfJoining: fields.dateOfJoining,
    photoUrl: fields.photoUrl,
    status: fields.status,
    addressLine1: fields.addressLine1,
    city: fields.city,
    state: fields.state,
    pinCode: fields.pinCode,
    aadhaarNumber: fields.aadhaarNumber,
    panNumber: fields.panNumber,
    uanNumber: fields.uanNumber,
    epfNumber: fields.epfNumber,
    bankAccountHolderName: fields.bankAccountHolderName,
    bankName: fields.bankName,
    bankAccountNumber: fields.bankAccountNumber,
    bankIfscCode: fields.bankIfscCode,
    bankBranchName: fields.bankBranchName,
    countryCode: fields.countryCode,
    role: fields.role,
    relatedId: fields.relatedId,
    isActive: fields.isActive,
  },
};

const updateEmployeeSchema = {
  $id: 'updateEmployee',
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: {
    biometricCode: fields.biometricCode,
    fullName: fields.fullName,
    type: fields.type,
    designation: fields.designation,
    department: { oneOf: [fields.department, { type: 'null' }] },
    email: fields.email,
    contactNumber: fields.contactNumber,
    gender: fields.gender,
    dateOfBirth: { oneOf: [fields.dateOfBirth, { type: 'null' }] },
    dateOfJoining: { oneOf: [fields.dateOfJoining, { type: 'null' }] },
    photoUrl: { oneOf: [fields.photoUrl, { type: 'null' }] },
    addressLine1: fields.addressLine1,
    city: fields.city,
    state: fields.state,
    pinCode: fields.pinCode,

    // Now editable
    aadhaarNumber: { oneOf: [fields.aadhaarNumber, { type: 'null' }] },
    panNumber: { oneOf: [fields.panNumber, { type: 'null' }] },
    uanNumber: { oneOf: [fields.uanNumber, { type: 'null' }] },
    epfNumber: { oneOf: [fields.epfNumber, { type: 'null' }] },

    terminationDate: { oneOf: [fields.terminationDate, { type: 'null' }] },
    terminationReason: { oneOf: [fields.terminationReason, { type: 'null' }] },
    bankAccountHolderName: { oneOf: [fields.bankAccountHolderName, { type: 'null' }] },
    bankName: { oneOf: [fields.bankName, { type: 'null' }] },
    bankAccountNumber: { oneOf: [fields.bankAccountNumber, { type: 'null' }] },
    bankIfscCode: { oneOf: [fields.bankIfscCode, { type: 'null' }] },
    bankBranchName: { oneOf: [fields.bankBranchName, { type: 'null' }] },
    countryCode: fields.countryCode,
  },
};

const updateEmployeeStatusSchema = {
  $id: 'updateEmployeeStatus',
  type: 'object',
  required: ['status'],
  additionalProperties: false,
  properties: { status: fields.status },
};

const employeeIdParamSchema = {
  $id: 'employeeIdParam',
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: { id: fields.id },
};

const listEmployeesQuerySchema = {
  $id: 'listEmployeesQuery',
  type: 'object',
  additionalProperties: false,
  properties: {
    branchId: fields.branchId,
    institutionId: fields.institutionId,
    type: fields.type,
    status: fields.status,
    search: { type: 'string', maxLength: 100 },
    page: { type: 'string', pattern: '^[1-9][0-9]*$' },
    limit: { type: 'string', pattern: '^[1-9][0-9]*$' },
  },
};

const branchSummaryResponseSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string' },
    type: { type: 'string' },
    city: { type: 'string' },
    state: { type: 'string' },
  },
};

const employeeItemResponseSchema = {
  $id: 'employeeResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    institutionId: { type: 'string' },
    branchId: { type: 'string' },
    employeeCode: { type: 'string' },
    biometricCode: { type: 'string' },
    fullName: { type: 'string' },
    type: fields.type,
    designation: { type: 'string' },
    department: { type: ['string', 'null'] },
    email: { type: 'string' },
    contactNumber: { type: 'string' },
    gender: { type: 'string' },
    dateOfBirth: { type: ['string', 'null'], format: 'date-time' },
    dateOfJoining: { type: ['string', 'null'], format: 'date-time' },
    photoUrl: { type: ['string', 'null'] },
    status: fields.status,
    addressLine1: { type: 'string' },
    city: { type: 'string' },
    state: { type: 'string' },
    pinCode: { type: 'string' },

    aadhaarNumber: { type: ['string', 'null'] },
    panNumber: { type: ['string', 'null'] },
    uanNumber: { type: ['string', 'null'] },
    epfNumber: { type: ['string', 'null'] },
    terminationDate: { type: ['string', 'null'], format: 'date' },
    terminationReason: { type: ['string', 'null'], minLength: 1, maxLength: 500 },

    bankAccountHolderName: { type: ['string', 'null'] },
    bankName: { type: ['string', 'null'] },
    bankAccountNumber: { type: ['string', 'null'] },
    bankIfscCode: { type: ['string', 'null'] },
    bankBranchName: { type: ['string', 'null'] },
    countryCode: { type: ['string', 'null'] },

    branch: branchSummaryResponseSchema,

    createdAt: { type: 'string', format: 'date-time' },
    createdBy: { type: 'string' },
    updatedAt: { type: 'string', format: 'date-time' },
    updatedBy: { type: 'string' },
  },
  required: ['id', 'employeeCode', 'fullName', 'type', 'status'],
};

const listEmployeesResponseSchema = {
  $id: 'listEmployeesResponse',
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    message: { type: 'string' },
    data: {
      type: 'object',
      properties: {
        items: { type: 'array', items: employeeItemResponseSchema },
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
  createEmployeeSchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
  employeeIdParamSchema,
  listEmployeesQuerySchema,
  employeeItemResponseSchema,
  listEmployeesResponseSchema,
};