// src/validators/validator.js
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const addErrors = require('ajv-errors');

// ===== Student =====
const {
  createStudentSchema,
  updateStudentSchema,
  updateStudentStatusSchema,
  studentIdParamSchema,
  branchIdPathParamSchema,
  listStudentsQuerySchema,

  studentResponseSchema,
  listStudentsResponseSchema,

  classMiniResponseSchema: studentClassMiniResponseSchema,
  branchMiniResponseSchema: studentBranchMiniResponseSchema,
  academicSessionMiniResponseSchema: studentAcademicSessionMiniResponseSchema,
} = require('./student.schema');

// ===== Branch =====
const {
  createBranchSchema,
  updateBranchSchema,
  updateBranchStatusSchema,
  branchIdParamSchema,
  institutionIdPathParamSchema,
  listBranchesQuerySchema,
  branchItemResponseSchema,
  listBranchesResponseSchema,
} = require('./branch.schema');

// ===== Institution =====
const {
  createInstitutionSchema,
  updateInstitutionSchema,
  institutionIdParamSchema,
  listInstitutionsQuerySchema,
  institutionResponseSchema,
  institutionMainBranchResponseSchema,
  institutionOverviewResponseSchema,
  updateInstitutionStatusSchema
} = require('./institution.schema');

// ===== Classes =====
const {
  createClassSchema,
  updateClassSchema,
  updateClassStatusSchema,
  classIdParamSchema,
  classInstitutionIdPathParamSchema,
  listClassesQuerySchema,
  searchClassesQuerySchema,
  classResponseSchema,

  institutionMiniResponseSchema,
  branchMiniResponseSchema, // class-file version
  academicSessionMiniResponseSchema, // class-file version
  employeeMiniResponseSchema,
} = require('./classes.schema');

// ===== Employees =====
const {
  createEmployeeSchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
  employeeIdParamSchema,
  listEmployeesQuerySchema,
  employeeItemResponseSchema,
  listEmployeesResponseSchema,
} = require('./employee.schema');

const {
  createAcademicSessionSchema,
  updateAcademicSessionSchema,
  updateAcademicSessionStatusSchema,
  academicSessionIdParamSchema,
  branchIdPathParamSchemas,
  listAcademicSessionsQuerySchema,
  academicSessionResponseSchema,
  branchMiniResponseSchemas,
} = require('./academic.schema');

// ===== Fee Structure =====
const { createFeeStructureSchema, updateFeeStructureSchema } = require('./feeStructure.schema');

//Application
const { createApplicationSchema, updateApplicationSchema, updateApplicationStatusSchema} = require('./admission/application.schema');

// ApplicationRequest
const { 
    createApplicationRequestSchema, 
    parentApplicationLookupSchema, 
    applicantApplicationLookupSchema,
    applicationRequestResponseSchema,
    parentLookupResponseSchema,
    parentLookupListResponseSchema,
    applicantLookupResponseSchema
} = require('./admission/applicationRequest.schema');

const { updateStudentFeePaymentSchema } = require('./studentFeeItem.schema');

// user response schema
const { userStudentsResponseSchema } = require('./user.schema');

// Match the real filename on disk (case-sensitive on Linux)
const { getFieldMessage, getErrorField } = require('./validationmessage');

// Document Verification
const { 
    verifyDocumentSchema,
    documentDetailsQuerySchema,
    documentListQuerySchema,
    documentResponseSchema,
    applicationDocumentSummarySchema,
    documentListResponseSchema
} = require('./admission/documentVerification.schema');

// ===== AJV setup =====
const ajv = new Ajv({
  allErrors: true,
  useDefaults: true,
  removeAdditional: true,
  verbose: true,
});
addFormats(ajv);
addErrors(ajv);

ajv.addKeyword({ keyword: 'errorUnit' });

// ===== Register all schemas =====
[
  // ---------- Student request ----------
  createStudentSchema,
  updateStudentSchema,
  updateStudentStatusSchema,
  studentIdParamSchema,
  branchIdPathParamSchema,
  listStudentsQuerySchema,

  // ✅ Student nested response schemas FIRST (aliased names)
  studentClassMiniResponseSchema,
  studentBranchMiniResponseSchema,
  studentAcademicSessionMiniResponseSchema,

  // ✅ Student parent response schemas LAST
  studentResponseSchema,
  listStudentsResponseSchema,

  // ---------- Branch ----------
  createBranchSchema,
  updateBranchSchema,
  updateBranchStatusSchema,
  branchIdParamSchema,
  institutionIdPathParamSchema,
  listBranchesQuerySchema,
  branchItemResponseSchema,
  listBranchesResponseSchema,

  // ---------- Institution ----------
  createInstitutionSchema,
  updateInstitutionSchema,
  institutionIdParamSchema,
  listInstitutionsQuerySchema,
  institutionResponseSchema,
  institutionMainBranchResponseSchema,
  institutionOverviewResponseSchema,
  updateInstitutionStatusSchema,

  // ---------- Class ----------
  createClassSchema,
  updateClassSchema,
  updateClassStatusSchema,
  classIdParamSchema,
  classInstitutionIdPathParamSchema,
  listClassesQuerySchema,
  searchClassesQuerySchema,

  // ✅ Class nested response schemas FIRST
  institutionMiniResponseSchema,
  branchMiniResponseSchema, // class-file version
  academicSessionMiniResponseSchema, // class-file version
  employeeMiniResponseSchema,

  // ✅ Class parent response schema LAST
  classResponseSchema,

  // ---------- Fee Structure ----------
  createFeeStructureSchema,
  updateFeeStructureSchema,

  // ---------- Employee ----------
  createEmployeeSchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
  employeeIdParamSchema,
  listEmployeesQuerySchema,
  employeeItemResponseSchema,
  listEmployeesResponseSchema,

  // stduent fee item
  updateStudentFeePaymentSchema,

  // academic session
  createAcademicSessionSchema,
  updateAcademicSessionSchema,
  updateAcademicSessionStatusSchema,
  academicSessionIdParamSchema,
  branchIdPathParamSchemas,
  listAcademicSessionsQuerySchema,
  academicSessionResponseSchema,
  branchMiniResponseSchemas,

  // user response schema
  userStudentsResponseSchema,

  // Application Schema
  createApplicationSchema,
  updateApplicationSchema,
  updateApplicationStatusSchema,

  // ApplicationRequest Schema
  createApplicationRequestSchema,
  parentApplicationLookupSchema,
  applicantApplicationLookupSchema,
  applicationRequestResponseSchema,
  parentLookupResponseSchema,
  parentLookupListResponseSchema,
  applicantLookupResponseSchema,

  // Document Verification Schema
  verifyDocumentSchema,
  documentDetailsQuerySchema,
  documentListQuerySchema,
  documentResponseSchema,
  applicationDocumentSummarySchema,
  documentListResponseSchema
]
  .filter(Boolean)
  .forEach((schema) => ajv.addSchema(schema));

/* =========================================================================
 * Sanitization helpers
 * ========================================================================= */

function trimStrings(value) {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) return value.map(trimStrings);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, trimStrings(v)]));
  }
  return value;
}

function collectRequiredFields(schema, acc = new Set()) {
  if (!schema || typeof schema !== 'object') return acc;
  if (Array.isArray(schema.required)) {
    schema.required.forEach((field) => acc.add(field));
  }
  ['oneOf', 'anyOf', 'allOf'].forEach((keyword) => {
    if (Array.isArray(schema[keyword])) {
      schema[keyword].forEach((subSchema) => collectRequiredFields(subSchema, acc));
    }
  });
  return acc;
}

function stripEmptyOptionalFields(payload, requiredFieldNames) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload;
  const result = { ...payload };
  for (const field of Object.keys(result)) {
    const value = result[field];
    if (value === '') {
      delete result[field];
    } else if (value === null && requiredFieldNames.has(field)) {
      delete result[field];
    }
  }
  return result;
}

const requiredFieldsCache = new Map();

function getRequiredFields(validateFn) {
  if (!requiredFieldsCache.has(validateFn)) {
    requiredFieldsCache.set(validateFn, collectRequiredFields(validateFn.schema));
  }
  return requiredFieldsCache.get(validateFn);
}

function sanitize(validateFn, raw) {
  const trimmed = trimStrings(raw);
  return stripEmptyOptionalFields(trimmed, getRequiredFields(validateFn));
}

/* =========================================================================
 * validate — for response whitelisting
 * ========================================================================= */
function validate(schemaId, data) {
  const validateFn = ajv.getSchema(schemaId);

  if (!validateFn) {
    throw new Error(`No response schema found for id: "${schemaId}"`);
  }

  const payload = JSON.parse(JSON.stringify(data));
  const valid = validateFn(payload);

  if (!valid) {
    console.error(`Response validation failed for "${schemaId}":`, validateFn.errors);
  }

  return payload;
}

function getSchemaFieldNames(schemaId) {
  const validateFn = ajv.getSchema(schemaId);
  if (!validateFn) {
    throw new Error(`No schema found for id: "${schemaId}"`);
  }
  return Object.keys(validateFn.schema.properties || {});
}

function validatePayload(schemaId, raw) {
  const validateFn = ajv.getSchema(schemaId);
  if (!validateFn) {
    throw new Error(`No schema found for id: "${schemaId}"`);
  }
  const payload = sanitize(validateFn, raw);
  const valid = validateFn(payload);

   const error = validateFn.errors[0];
        const field = getErrorField(error);
        const message = getFieldMessage(field, error);

  return { valid, errors: valid ? [] : validateFn.errors, data: payload,message };
}

/* =========================================================================
 * Middleware
 * ========================================================================= */
exports.validator = {
  makeValidator: (schemaId, source = 'body') => {
    return (req, res, next) => {
      const validateFn = ajv.getSchema(schemaId);

      if (!validateFn) {
        return res.status(500).json({
          success: false,
          message: `No schema found for id: "${schemaId}"`,
        });
      }

      const payload = sanitize(validateFn, req[source]);

      if (!validateFn(payload)) {
        const error = validateFn.errors[0];
        const field = getErrorField(error);
        const message = getFieldMessage(field, error);

        return res.status(400).json({
          success: false,
          status: 400,
          code: 'validation_error',
          category: 'validation',
          retryable: false,
          message,
        });
      }

      req[source] = payload;
      next();
    };
  },

  makeParamValidator: (schemaId, source = 'params') => {
    return (req, res, next) => {
      const validateFn = ajv.getSchema(schemaId);

      if (!validateFn) {
        return res.status(500).json({
          success: false,
          message: `No schema found for id: "${schemaId}"`,
        });
      }

      const payload = sanitize(validateFn, req[source]);

      if (!validateFn(payload)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid parameters',
          errors: validateFn.errors.map((error) => {
            const field = getErrorField(error);
            return {
              field,
              message: getFieldMessage(field, error),
            };
          }),
        });
      }

      req[source] = payload;
      next();
    };
  },

  validate,
  getSchemaFieldNames,
  validatePayload,
};
