'use strict';

/**
 * Document Verification Validation Schemas
 * 
 * Updated for pre-admission flow working with ApplicationRequest.documents JSON column.
 */

// Document statuses
const DOCUMENT_STATUSES = ['PENDING', 'UPLOADED', 'VERIFIED', 'REJECTED', 'NOT_REQUIRED'];

const verifyDocumentSchema = {
    $id: 'verifyDocument',
    type: 'object',
    properties: {
        status: { type: 'string', enum: DOCUMENT_STATUSES },
        // Optional master status fields (from master status table)
        statusCode: { type: ['string', 'null'], maxLength: 50 },
        statusName: { type: ['string', 'null'], maxLength: 100 },
        rejectionReason: { type: ['string', 'null'], minLength: 1 },
        rejectionComment: { type: ['string', 'null'] }
    },
    required: ['status'],
    additionalProperties: false,
    errorMessage: {
        additionalProperties: 'Request contains an unexpected field',
        required: { status: 'Status is required' }
    }
};

// Schema for document details query params (if needed)
const documentDetailsQuerySchema = {
    $id: 'documentDetailsQuery',
    type: 'object',
    properties: {
        preview: { type: 'boolean', default: true },
        download: { type: 'boolean', default: false }
    },
    additionalProperties: false
};

// Schema for document list query params
const documentListQuerySchema = {
    $id: 'documentListQuery',
    type: 'object',
    properties: {
        page: { type: 'integer', minimum: 1, default: 1 },
        limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
        search: { type: 'string', maxLength: 100 },
        classAppliedId: { type: 'string' },
        verifyStatus: { type: 'string', enum: DOCUMENT_STATUSES },
        applicationNo: { type: 'string' },
        institutionId: { type: 'string' },
        branchId: { type: 'string' },
        academicSessionId: { type: 'string' }
    },
    additionalProperties: false
};

// Response schemas
const documentResponseSchema = {
    $id: 'documentResponse',
    type: 'object',
    additionalProperties: true,
    properties: {
        id: { type: 'string' },
        documentName: { type: 'string' },
        isRequired: { type: 'boolean' },
        fileName: { type: 'string' },
        fileKey: { type: 'string' },
        fileSize: { type: 'number' },
        uploadedAt: { type: 'string', format: 'date-time' },
        Status: { type: 'string', enum: DOCUMENT_STATUSES },
        verifiedAt: { type: ['string', 'null'], format: 'date-time' },
        verifiedBy: { type: ['string', 'null'] },
        rejectionReason: { type: ['string', 'null'] },
        rejectionComment: { type: ['string', 'null'] },
        previewUrl: { type: ['string', 'null'] },
        downloadUrl: { type: ['string', 'null'] }
    }
};

const applicationDocumentSummarySchema = {
    $id: 'applicationDocumentSummary',
    type: 'object',
    additionalProperties: true,
    properties: {
        id: { type: 'string' },
        applicationNo: { type: 'string' },
        fullName: { type: ['string', 'null'] },
        dateOfBirth: { type: ['string', 'null'] },
        gender: { type: ['string', 'null'] },
        classAppliedName: { type: ['string', 'null'] },
        academicSessionName: { type: ['string', 'null'] },
        institutionId: { type: ['string', 'null'] },
        branchId: { type: ['string', 'null'] },
        academicSessionId: { type: ['string', 'null'] },
        classAppliedId: { type: ['string', 'null'] },
        status: { type: 'string' },
        feeStatus: { type: 'string' },
        provisioningStatus: { type: 'string' },
        submittedAt: { type: ['string', 'null'] },
        documents: { type: 'array', items: { $ref: 'documentResponse' } },
        documentCount: { type: 'integer' },
        verifiedCount: { type: 'integer' },
        rejectedCount: { type: 'integer' },
        pendingCount: { type: 'integer' },
        allMandatoryVerified: { type: 'boolean' }
    }
};

const documentListResponseSchema = {
    $id: 'documentListResponse',
    type: 'object',
    additionalProperties: true,
    properties: {
        items: { type: 'array', items: { $ref: 'applicationDocumentSummary' } },
        total: { type: 'integer' },
        page: { type: 'integer' },
        limit: { type: 'integer' },
        totalPages: { type: 'integer' }
    }
};

module.exports = {
    // Request schemas
    verifyDocumentSchema,
    documentDetailsQuerySchema,
    documentListQuerySchema,
    
    // Response schemas
    documentResponseSchema,
    applicationDocumentSummarySchema,
    documentListResponseSchema,
    
    // Constants
    DOCUMENT_STATUSES
};