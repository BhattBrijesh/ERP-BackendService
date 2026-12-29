const applicationMessages = require('./admission/application.validation.message');
const fieldMessages = {
  // ── Institution ──
  name: {
    required: 'name is required',
  },
  code: {
    required: 'code is required',
    pattern: 'Code may only contain letters, numbers, hyphens and underscores',
  },
  website: {
    required: 'Website is required',
  },
  contactNumber: {
    required: 'Contact number is required',
    pattern: 'Contact number must be 10 digits',
  },
  logoUrl: {
    format: 'Logo URL must be a valid URL',
  },
  type: {
    required: 'Institution type is required',
    enum: (error) => `Type must be one of: ${error.params.allowedValues.join(', ')}`,
  },
  board: {
    required: 'Board is required for School',
  },
  mainBranchName: {
    required: 'Main branch name is required',
  },
  branchCode: {
    required: 'Branch code is required',
    pattern: 'Branch code may only contain letters, numbers, hyphens and underscores',
  },
  address: {
    required: 'Address is required',
  },
  contactPersonName: {
    required: 'Contact person name is required',
  },
  contactPersonEmail: {
    required: 'Contact person email is required',
    format: 'Enter a valid contact person email address',
  },

  // ── Branch ──
  contactNumber: {
    required: 'Contact number is required',
    pattern: 'Contact number must be 10 digits',
  },
  configurationType: {
    required: 'Branch configuration is required',
    enum: (error) => `Configuration must be one of: ${error.params.allowedValues.join(', ')}`,
  },
  sourceBranchId: {
    required: 'Copy From branch is required',
  },
  isActive: {
    required: 'isActive is required',
    type: 'isActive must be true or false',
  },
  isMainBranch: {
    type: 'isMainBranch must be true or false',
  },
  copyAcademicStructure: {
    type: 'Copy academic structure must be true or false',
  },
  institutionId: {
    required: 'Institution id is required',
  },

  // ── Student ──
  fullName: {
    required: 'Student name is required',
    minLength: 'Student name is required',
  },
  admissionNo: {
    required: 'Admission number is required',
  },
  rollNo: {
    required: 'Roll number is required',
  },
  admissionDate: {
    format: 'Admission date must be YYYY-MM-DD',
    pattern: 'Admission date must be YYYY-MM-DD',
  },
  dateOfBirth: {
    required: 'Date of birth is required',
    format: 'Date of birth must be YYYY-MM-DD',
    pattern: 'Date of birth must be YYYY-MM-DD',
  },
  gender: {
    required: 'Gender is required',
    enum: (error) => `Gender must be one of: ${error.params.allowedValues.join(', ')}`,
  },
  addressLine1: {
    required: 'Address is required',
  },
  city: {
    required: 'City is required',
  },
  state: {
    required: 'State is required',
  },
  pinCode: {
    required: 'PIN code is required',
    pattern: 'PIN code must be exactly 6 digits',
  },
  parentName: {
    required: 'Parent/Guardian name is required',
  },
  parentContact: {
    required: 'Parent contact number is required',
    pattern: 'Contact number must be 10 digits',
  },
  parentEmail: {
    format: 'Enter a valid parent email address',
  },
  relationship: {
    required: 'Relationship is required',
  },
  academicYearId: {
    required: 'Academic session / year is required',
  },
  classId: {
    required: 'Class/Grade is required',
    minLength: 'classId is required',
  },
  sectionId: {
    required: 'Section is required',
  },
  academicSessionId: {
    required: 'Academic session is required',
  },
  programId: {
    required: 'Program is required',
  },
  streamId: {
    required: 'Stream is required',
  },
  semesterId: {
    required: 'Semester is required',
  },
  branchId: {
    required: 'Branch id is required',
  },
  photoUrl: {
    format: 'Photo URL must be a valid URL',
  },
  search: {
    required: 'For search use at least one query parameter',
  },

  // ── Employee ──
  employeeCode: {
    required: 'Employee code is required',
    minLength: 'Employee code is required',
    maxLength: 'Employee code cannot be more than 30 characters',
  },
  biometricCode: {
    required: 'Biometric code is required',
    minLength: 'Biometric code is required',
    maxLength: 'Biometric code cannot be more than 30 characters',
  },
  designation: {
    required: 'Designation is required',
    maxLength: 'Designation cannot be more than 100 characters',
  },
  department: {
    maxLength: 'Department cannot be more than 100 characters',
  },
  aadhaarNumber: {
    required: 'Aadhaar number is required',
    pattern: 'Aadhaar number can contain digits only (no letters or special characters)',
    minLength: 'Aadhaar number must be exactly 12 digits',
    maxLength: 'Aadhaar number must be exactly 12 digits',
  },
  panNumber: {
    required: 'PAN is required',
    pattern: 'PAN can contain letters and numbers only (no special characters)',
    minLength: 'PAN must be exactly 10 characters (e.g. ABCDE1234F)',
    maxLength: 'PAN must be exactly 10 characters (e.g. ABCDE1234F)',
  },
  uanNumber: {
    pattern: 'UAN can contain digits only (no letters or special characters)',
    minLength: 'UAN must be exactly 12 digits',
    maxLength: 'UAN must be exactly 12 digits',
  },
  epfNumber: {
    pattern: 'EPF number can contain letters and numbers only (no special characters)',
    minLength: 'EPF number cannot be empty',
    maxLength: 'EPF number cannot be more than 20 characters',
  },
  bankAccountNumber: {
    pattern: 'Bank account number can contain digits only (no letters or special characters)',
    minLength: 'Bank account number must be between 9 and 20 digits',
    maxLength: 'Bank account number must be between 9 and 20 digits',
  },
  bankIfscCode: {
    pattern: 'IFSC code can contain letters and numbers only (no special characters)',
    minLength: 'IFSC code must be exactly 11 characters (e.g. SBIN0001234)',
    maxLength: 'IFSC code must be exactly 11 characters (e.g. SBIN0001234)',
  },
  bankAccountHolderName: {
    maxLength: 'Account holder name cannot be more than 150 characters',
  },
  bankName: {
    maxLength: 'Bank name cannot be more than 150 characters',
  },
  bankBranchName: {
    maxLength: 'Bank branch name cannot be more than 150 characters',
  },
  dateOfJoining: {
    format: 'Date of joining must be YYYY-MM-DD',
  },
  terminationDate: {
    format: 'Termination date must be YYYY-MM-DD',
  },
  terminationReason: {
    maxLength: 'Termination reason cannot be more than 500 characters',
  },
  countryCode: {
    required: 'Country code is required',
    minLength: 'Country code is required',
  },
  //---------------------Fee Structure----------------------------

  gracePeriod: {
    type: 'gracePeriod must be a string',
  },
  isPublish: {
    required: 'isPublish is required',
    type: 'isPublish must be true or false',
  },

  items: {
    required: 'items is required',
    minItems: 'At least one fee category item is required',
  },
  feeCategoryId: {
    required: 'feeCategoryId is required for each item',
    minLength: 'feeCategoryId is required for each item',
  },
  feeCategoryName: {
    required: 'feeCategoryName is required for each item',
    minLength: 'feeCategoryName is required for each item',
  },
  frequency: {
    required: 'frequency is required for each item',
    enum: (error) => `frequency must be one of: ${error.params.allowedValues.join(', ')}`,
  },
  occurrences: {
    required: 'occurrences is required for each item',
    type: 'occurrences must be a whole number',
    exclusiveMinimum: 'occurrences must be a positive number',
  },
  feeAmount: {
    required: 'feeAmount is required for each item',
    type: 'feeAmount must be a number',
    exclusiveMinimum: 'feeAmount must be a positive number',
  },
  isAllowPartialPayment: {
    required: 'isAllowPartialPayment is required for each item',
    type: 'isAllowPartialPayment must be true or false',
  },
  paidAmount: {
    required: 'paidAmount is required',
    type: 'paidAmount must be a number',
    minimum: 'paidAmount cannot be negative',
  },

  status: {
    required: 'status is required',
    type: 'status must be a string',
    enum: (error) => `status must be one of: ${error.params.allowedValues.join(', ')}`,
  },
  role: {
    required: 'role is required',
    minLength: 'role is required',
  },

  ...applicationMessages
};

function humanize(field = '') {
  const spaced = field.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function lengthUnit(error) {
  return error.parentSchema?.errorUnit || 'character';
}

function pluralize(word, count) {
  return count === 1 ? word : `${word}s`;
}

function defaultMessage(field, error) {
  const label = humanize(field);

  switch (error.keyword) {
    case 'required':
      return `${humanize(error.params.missingProperty)} is required`;
    case 'additionalProperties':
      return `${humanize(error.params.additionalProperty)} is not an allowed field`;
    case 'minLength': {
      const unit = lengthUnit(error);
      return `${label} cannot have less than ${error.params.limit} ${pluralize(unit, error.params.limit)}`;
    }
    case 'maxLength': {
      const unit = lengthUnit(error);
      return `${label} cannot be more than ${error.params.limit} ${pluralize(unit, error.params.limit)}`;
    }
    case 'pattern':
      return `${label} is not valid`;
    case 'format':
      return `${label} is not a valid ${error.params.format}`;
    case 'type':
      return `${label} must be of type ${error.params.type}`;
    case 'enum':
      return `${label} must be one of: ${error.params.allowedValues.join(', ')}`;
    case 'minimum':
      return `${label} must be at least ${error.params.limit}`;
    case 'maximum':
      return `${label} must be at most ${error.params.limit}`;
    case 'oneOf':
    case 'anyOf':
      return `${label} is invalid`;
    default:
      return error.message;
  }
}

/**
 * Resolve a human-friendly message for a single AJV error.
 * @param {string} field - resolved field name (see getErrorField below)
 * @param {object} error - the AJV error object
 */
function getFieldMessage(field, error) {
  const entry = fieldMessages[field]?.[error.keyword];

  if (typeof entry === 'function') return entry(error);
  if (typeof entry === 'string') return entry;

  return defaultMessage(field, error);
}
function getErrorField(error) {
  return (
    error.params?.missingProperty ||
    error.params?.additionalProperty ||
    error.instancePath.replace(/^\//, '') ||
    'value'
  );
}

module.exports = { getFieldMessage, getErrorField, humanize, fieldMessages };
