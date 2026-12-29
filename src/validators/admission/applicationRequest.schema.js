'use strict';

/**
 * ApplicationRequest Validation Schemas
 * 
 * Handles validation for:
 * 1. Create Application Request (POST /api/v1/application-requests)
 * 2. Parent Application Lookup (POST /api/v1/admission-access/parent)
 * 3. Applicant Application Lookup (POST /api/v1/admission-access/applicant)
 */

// ============================================================================
// COMMON FIELD DEFINITIONS
// ============================================================================

const idField = { type: 'string', minLength: 1, errorMessage: 'ID is required' };
const optionalStringField = { type: ['string', 'null'] };
const dateField = { type: 'string', format: 'date-time', errorMessage: 'Must be a valid ISO date string' };
const dateOnlyField = { type: 'string', format: 'date', errorMessage: 'Must be a valid date (YYYY-MM-DD)' };

const mobileNumberField = { 
    type: 'string', 
    pattern: '^[0-9]{10}$', 
    errorMessage: 'Mobile number must be 10 digits' 
};

const emailField = { 
    type: ['string', 'null'], 
    format: 'email', 
    errorMessage: 'Enter a valid email address' 
};

const aadhaarField = { 
    type: ['string', 'null'], 
    pattern: '^[0-9]{12}$', 
    errorMessage: 'Aadhaar number must be 12 digits' 
};

const pinCodeField = { 
    type: ['string', 'null'], 
    pattern: '^[0-9]{6}$', 
    errorMessage: 'PIN code must be 6 digits' 
};

const booleanField = { type: ['boolean', 'null'] };

// Frontend document schema (what frontend sends during application submission)
const frontendDocumentSchema = {
    type: 'object',
    properties: {
        documentName: { type: 'string', minLength: 1 },
        fileName: { type: 'string', minLength: 1 },
        fileKey: { type: 'string', minLength: 1, pattern: '^admissions/' },
        fileSize: { type: 'number', minimum: 1 }
    },
    required: ['documentName', 'fileName', 'fileKey', 'fileSize'],
    additionalProperties: false
};

// Backend document schema (internal structure stored in ApplicationRequest.documents JSON)
// This is the transformed structure with backend-generated fields
const backendDocumentSchema = {
    type: 'object',
    properties: {
        id: { type: 'string', minLength: 1 }, // UUID
        documentName: { type: 'string', minLength: 1 },
        isRequired: { type: 'boolean' },
        fileName: { type: 'string', minLength: 1 },
        fileKey: { type: 'string', minLength: 1 },
        fileSize: { type: 'number', minimum: 1 },
        uploadedAt: { type: 'string', format: 'date-time' },
        Status: { type: 'string', enum: ['PENDING', 'UPLOADED', 'VERIFIED', 'REJECTED', 'NOT_REQUIRED'] },
        verifiedAt: { type: ['string', 'null'], format: 'date-time' },
        verifiedBy: { type: ['string', 'null'] },
        rejectionReason: { type: ['string', 'null'] },
        rejectionComment: { type: ['string', 'null'] }
    },
    required: ['id', 'documentName', 'isRequired', 'fileName', 'fileKey', 'fileSize', 'uploadedAt', 'Status'],
    additionalProperties: false
};

// Document schema for JSON documents array (accepts frontend format, validates required fields)
const documentSchema = frontendDocumentSchema;

// Source of info schema (JSON array of strings)
const sourceOfInfoSchema = {
    type: 'array',
    items: { type: 'string' },
    minItems: 0
};

// ============================================================================
// CREATE APPLICATION REQUEST SCHEMA
// ============================================================================

const createApplicationRequestProperties = {
    // Academic details
    institutionId: { type: ['string', 'null'], minLength: 1 },
    branchId: { type: ['string', 'null'], minLength: 1 },
    academicSessionId: { type: ['string', 'null'], minLength: 1 },
    academicSessionName: { type: ['string', 'null'] },
    classAppliedId: { type: ['string', 'null'], minLength: 1 },
    classAppliedName: { type: ['string', 'null'] },

    // Student details
    fullName: { type: 'string', minLength: 1, maxLength: 150 },
    dateOfBirth: dateOnlyField,
    gender: { type: ['string', 'null'], enum: ['MALE', 'FEMALE', 'OTHER'] },
    nationality: { type: ['string', 'null'] },
    bloodGroup: { type: ['string', 'null'] },
    religion: { type: ['string', 'null'] },
    category: { type: ['string', 'null'], maxLength: 50 },
    aadhaarNumber: aadhaarField,
    studentEmail: emailField,
    photoUrl: { type: ['string', 'null'] },

    // Father details
    fatherName: { type: ['string', 'null'], maxLength: 150 },
    fatherOccupation: { type: ['string', 'null'], maxLength: 150 },
    fatherEmail: emailField,
    fatherPrimaryNumber: { type: ['string', 'null'], pattern: '^[0-9]{10}$' },
    fatherSecondaryNumber: { type: ['string', 'null'], pattern: '^[0-9]{10}$' },
    // Father access approval timestamp (set by admin, not during creation)
    fatherAccessApprovedAt: { type: ['string', 'null'], format: 'date-time' },

    // Mother details
    motherName: { type: ['string', 'null'], maxLength: 150 },
    motherOccupation: { type: ['string', 'null'], maxLength: 150 },
    motherEmail: emailField,
    motherPrimaryNumber: { type: ['string', 'null'], pattern: '^[0-9]{10}$' },
    motherSecondaryNumber: { type: ['string', 'null'], pattern: '^[0-9]{10}$' },
    // Mother access approval timestamp
    motherAccessApprovedAt: { type: ['string', 'null'], format: 'date-time' },

    // Additional guardian details
    guardianName: { type: ['string', 'null'], maxLength: 150 },
    guardianOccupation: { type: ['string', 'null'], maxLength: 150 },
    guardianEmail: emailField,
    guardianRelationship: { type: ['string', 'null'], maxLength: 30 },
    guardianPrimaryNumber: { type: ['string', 'null'], pattern: '^[0-9]{10}$' },
    guardianSecondaryNumber: { type: ['string', 'null'], pattern: '^[0-9]{10}$' },
    // Guardian access approval timestamp
    guardianAccessApprovedAt: { type: ['string', 'null'], format: 'date-time' },

    // Previous school details
    previousSchool: { type: ['string', 'null'] },
    previousClassId: { type: ['string', 'null'] },
    previousClassName: { type: ['string', 'null'] },

    // Current address
    address: { type: ['string', 'null'] },
    addressLine2: { type: ['string', 'null'] },
    city: { type: ['string', 'null'] },
    state: { type: ['string', 'null'] },
    pinCode: pinCodeField,

    // Permanent address
    isPermanentAddressSame: booleanField,
    permanentAddressLine1: { type: ['string', 'null'] },
    permanentAddressLine2: { type: ['string', 'null'] },
    permanentCity: { type: ['string', 'null'] },
    permanentState: { type: ['string', 'null'] },
    permanentPinCode: pinCodeField,

    // Sibling info
    hasSiblingInSchool: booleanField,

    // Admission details
    admissionType: { type: 'string', default: 'REGULAR', enum: ['REGULAR', 'TRANSFER', 'RTE', 'SPORTS_QUOTA'] },
    sectionPreference: { type: ['string', 'null'] },
    campusName: { type: ['string', 'null'] },
    intendedStartDate: dateOnlyField,
    sourceOfInfo: sourceOfInfoSchema, // Changed from string to JSON array
    additionalInfo: { type: ['string', 'null'] },
    paymentMode: { type: ['string', 'null'], enum: ['ONLINE', 'OFFLINE'] },

    // Documents
    documents: {
        type: 'array',
        items: documentSchema,
        minItems: 0
    }
};

const createApplicationRequestSchema = {
    $id: 'createApplicationRequest',
    type: 'object',
    properties: createApplicationRequestProperties,
    required: [
        'fullName',
        'dateOfBirth',
        'gender',
        'fatherName',
        'fatherOccupation',
        'fatherEmail',
        'motherName',
        'motherOccupation',
        'motherEmail',
        'intendedStartDate',
        'sourceOfInfo'
    ],
    additionalProperties: false,
    errorMessage: { additionalProperties: 'Request contains an unexpected field' }
};

// ============================================================================
// PARENT APPLICATION LOOKUP SCHEMA
// ============================================================================

const parentApplicationLookupSchema = {
    $id: 'parentApplicationLookup',
    type: 'object',
    properties: {
        primaryMobileNumber: mobileNumberField
    },
    required: ['primaryMobileNumber'],
    additionalProperties: false,
    errorMessage: { additionalProperties: 'Request contains an unexpected field' }
};

// ============================================================================
// APPLICANT APPLICATION LOOKUP SCHEMA
// ============================================================================

const applicantApplicationLookupSchema = {
    $id: 'applicantApplicationLookup',
    type: 'object',
    properties: {
        applicationNo: { type: 'string', minLength: 1, errorMessage: 'Application number is required' }
    },
    required: ['applicationNo'],
    additionalProperties: false,
    errorMessage: { additionalProperties: 'Request contains an unexpected field' }
};

// ============================================================================
// RESPONSE SCHEMAS (for response validation/whitelisting)
// ============================================================================

const applicationRequestResponseSchema = {
    $id: 'applicationRequestResponse',
    type: 'object',
    additionalProperties: true,
    properties: {
        id: { type: 'string' },
        applicationNo: { type: 'string' },
        institutionId: { type: ['string', 'null'] },
        branchId: { type: ['string', 'null'] },
        academicSessionId: { type: ['string', 'null'] },
        academicSessionName: { type: ['string', 'null'] },
        classAppliedId: { type: ['string', 'null'] },
        classAppliedName: { type: ['string', 'null'] },
        fullName: { type: ['string', 'null'] },
        dateOfBirth: { type: ['string', 'null'] },
        gender: { type: ['string', 'null'] },
        nationality: { type: ['string', 'null'] },
        bloodGroup: { type: ['string', 'null'] },
        religion: { type: ['string', 'null'] },
        category: { type: ['string', 'null'] },
        aadhaarNumber: { type: ['string', 'null'] },
        studentEmail: { type: ['string', 'null'] },
        photoUrl: { type: ['string', 'null'] },
        fatherName: { type: ['string', 'null'] },
        fatherOccupation: { type: ['string', 'null'] },
        fatherEmail: { type: ['string', 'null'] },
        fatherPrimaryNumber: { type: ['string', 'null'] },
        fatherSecondaryNumber: { type: ['string', 'null'] },
        fatherAccessApprovedAt: { type: ['string', 'null'] },
        motherName: { type: ['string', 'null'] },
        motherOccupation: { type: ['string', 'null'] },
        motherEmail: { type: ['string', 'null'] },
        motherPrimaryNumber: { type: ['string', 'null'] },
        motherSecondaryNumber: { type: ['string', 'null'] },
        motherAccessApprovedAt: { type: ['string', 'null'] },
        guardianName: { type: ['string', 'null'] },
        guardianOccupation: { type: ['string', 'null'] },
        guardianEmail: { type: ['string', 'null'] },
        guardianRelationship: { type: ['string', 'null'] },
        guardianPrimaryNumber: { type: ['string', 'null'] },
        guardianSecondaryNumber: { type: ['string', 'null'] },
        guardianAccessApprovedAt: { type: ['string', 'null'] },
        previousSchool: { type: ['string', 'null'] },
        previousClassId: { type: ['string', 'null'] },
        previousClassName: { type: ['string', 'null'] },
        address: { type: ['string', 'null'] },
        addressLine2: { type: ['string', 'null'] },
        city: { type: ['string', 'null'] },
        state: { type: ['string', 'null'] },
        pinCode: { type: ['string', 'null'] },
        isPermanentAddressSame: { type: ['boolean', 'null'] },
        permanentAddressLine1: { type: ['string', 'null'] },
        permanentAddressLine2: { type: ['string', 'null'] },
        permanentCity: { type: ['string', 'null'] },
        permanentState: { type: ['string', 'null'] },
        permanentPinCode: { type: ['string', 'null'] },
        hasSiblingInSchool: { type: ['boolean', 'null'] },
        admissionType: { type: 'string' },
        sectionPreference: { type: ['string', 'null'] },
        campusName: { type: ['string', 'null'] },
        intendedStartDate: { type: ['string', 'null'] },
        sourceOfInfo: { type: ['array', 'null'] },
        additionalInfo: { type: ['string', 'null'] },
        paymentMode: { type: ['string', 'null'] },
        documents: { type: ['array', 'null'] },
        status: { type: 'string' },
        statusHistory: { type: ['array', 'null'] },
        feeStatus: { type: 'string' },
        feeVerifiedAt: { type: ['string', 'null'] },
        paymentVerificationRef: { type: ['string', 'null'] },
        provisioningStatus: { type: 'string' },
        applicantPasswordHash: { type: ['string', 'null'] },
        submittedAt: { type: ['string', 'null'] },
        applicationId: { type: ['string', 'null'] },
        convertedAt: { type: ['string', 'null'] },
        createdAt: { type: 'string' },
        createdBy: { type: 'string' },
        updatedAt: { type: 'string' },
        updatedBy: { type: 'string' }
    }
};

const parentLookupResponseSchema = {
    $id: 'parentLookupResponse',
    type: 'object',
    additionalProperties: true,
    properties: {
        applicationNo: { type: 'string' },
        fullName: { type: ['string', 'null'] },
        status: { type: 'string' },
        feeStatus: { type: 'string' },
        classAppliedName: { type: ['string', 'null'] },
        academicSessionName: { type: ['string', 'null'] },
        submittedAt: { type: ['string', 'null'] }
    }
};

const parentLookupListResponseSchema = {
    $id: 'parentLookupListResponse',
    type: 'object',
    additionalProperties: true,
    properties: {
        items: {
            type: 'array',
            items: { $ref: 'parentLookupResponse' }
        },
        total: { type: 'integer' }
    }
};

const applicantLookupResponseSchema = {
    $id: 'applicantLookupResponse',
    type: 'object',
    additionalProperties: true,
    properties: {
        applicationNo: { type: 'string' },
        fullName: { type: ['string', 'null'] },
        dateOfBirth: { type: ['string', 'null'] },
        gender: { type: ['string', 'null'] },
        classAppliedName: { type: ['string', 'null'] },
        academicSessionName: { type: ['string', 'null'] },
        status: { type: 'string' },
        feeStatus: { type: 'string' },
        submittedAt: { type: ['string', 'null'] }
    }
};

module.exports = {
    // Request schemas
    createApplicationRequestSchema,
    parentApplicationLookupSchema,
    applicantApplicationLookupSchema,
    
    // Response schemas
    applicationRequestResponseSchema,
    parentLookupResponseSchema,
    parentLookupListResponseSchema,
    applicantLookupResponseSchema
};