'use strict';

const idField = { type: 'string', minLength: 1, errorMessage: 'ID is required' };
const stringField = { type: 'string', minLength: 1, errorMessage: 'This field is required' };
const optionalStringField = { type: ['string', 'null'] };
const dateField = { type: 'string', format: 'date-time', errorMessage: 'Must be a valid ISO date string' };

// Child Schema for Documents
const documentSchema = {
    type: 'object',
    properties: {
        documentName: { type: 'string', minLength: 1 },
        fileUrl: { type: ['string', 'null'] },
        fileName: { type: ['string', 'null'] },
        fileSize: { type: ['string', 'null'] },
        uploadStatus: { type: 'string' }
    },
    required: ['documentName', 'uploadStatus'],
    additionalProperties: false
};

const applicationProperties = {
    academicSessionId: idField,
    academicSessionName: stringField,
    classAppliedId: idField,
    classAppliedName: stringField,
    
    fullName: stringField,
    dateOfBirth: dateField,
    gender: stringField,
    nationality: stringField,
    bloodGroup: optionalStringField,
    religion: optionalStringField,
    aadhaarNumber: { type: ['string', 'null'], pattern: '^[0-9]{12}$', errorMessage: 'Must be 12 digits' },
    photoUrl: optionalStringField,
    
    previousSchool: optionalStringField,
    previousClassId: optionalStringField,
    previousClassName: optionalStringField,

    // Father Details (Required)
    fatherName: stringField,
    fatherOccupation: stringField,
    fatherEmail: { type: 'string', format: 'email' },
    fatherIsPrimary: { type: 'boolean' },

    // Mother Details 
    motherName: stringField,
    motherOccupation: stringField,
    motherEmail: { type: ['string', 'null'], format: 'email' },
    motherIsPrimary: { type: 'boolean' },

    primaryMobileNumber: { type: 'string', pattern: '^[0-9]{10}$' },

    address: optionalStringField,
    city: optionalStringField,
    state: optionalStringField,
    pinCode: { type: ['string', 'null'], pattern: '^[0-9]{6}$' },

    admissionType: stringField,
    sectionPreference: optionalStringField,
    campusName: optionalStringField,
    intendedStartDate: dateField,
    
    sourceOfInfo: stringField,
    additionalInfo: optionalStringField,

    documents: {
        type: 'array',
        items: documentSchema,
        minItems: 1
    }
};

const createApplicationSchema = {
    $id: 'createApplication',
    type: 'object',
    properties: applicationProperties,
    required: [
        'academicSessionId', 'academicSessionName', 'classAppliedId', 'classAppliedName', 
        'fullName', 'dateOfBirth', 'gender', 'nationality', 'admissionType', 
        'fatherName', 'fatherOccupation', 'fatherEmail',
        'motherName', 'motherOccupation',
        'primaryMobileNumber',
        'intendedStartDate', 'sourceOfInfo', 'documents'
    ],
    additionalProperties: false,
    errorMessage: { additionalProperties: 'Request contains an unexpected field' }
};

const updateApplicationSchema = {
    $id: 'updateApplication',
    type: 'object',
    properties: applicationProperties,
    required: [],
    additionalProperties: false,
    errorMessage: { additionalProperties: 'Request contains an unexpected field' }
};

const updateApplicationStatusSchema = {
    $id: 'updateApplicationStatus',
    type: 'object',
    properties: {
        status: stringField
    },
    required: ['status'],
    additionalProperties: false
};

const verifyDocumentSchema = {
    $id: 'verifyDocument',
    type: 'object',
    properties: {
        verifyStatus: { type: 'string', enum: ['Verified', 'Rejected'] },
        rejectionReason: { type: ['string', 'null'] },
        rejectionComment: { type: ['string', 'null'] }
    },
    required: ['verifyStatus'],
    additionalProperties: false
};

module.exports = {
    createApplicationSchema,
    updateApplicationSchema,
    updateApplicationStatusSchema,
    verifyDocumentSchema
};