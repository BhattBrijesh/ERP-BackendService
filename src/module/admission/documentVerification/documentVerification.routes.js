'use strict';

/**
 * Document Verification Routes (Pre-Admission Flow)
 * 
 * All endpoints work with ApplicationRequest.documents JSON column.
 * Requires authentication and authorization.
 */

const router = require('express').Router();
const documentVerificationController = require('./documentVerification.controller');
const { validator } = require('@/validators/validator');
const { requireAuth } = require('@/common/middleware/authentication');
const { authorize } = require('@/common/middleware/authorization');

// All routes require authentication and authorization
router.use(requireAuth);
router.use(authorize);

/**
 * @route GET /api/v1/admissions/document-verification
 * @description List applications with documents for verification tab
 * @access Private (Admin, BranchHead)
 * @query { page, limit, search, classAppliedId, verifyStatus, applicationNo, institutionId, branchId, academicSessionId }
 * @returns { items: [{ application info + document summary }], total, page, limit, totalPages }
 */
router.get('/', documentVerificationController.getDocumentVerifications);

/**
 * @route GET /api/v1/admissions/document-verification/:applicationId
 * @description Get all documents for a specific application request
 * @access Private (Admin, BranchHead)
 * @returns { application, documents, documentCount, verifiedCount, rejectedCount, pendingCount, allMandatoryVerified }
 */
router.get('/:applicationId', documentVerificationController.getApplicationDocuments);

/**
 * @route GET /api/v1/admissions/document-verification/:applicationId/documents/:documentId
 * @description Get a specific document with signed URL for preview/download
 * @access Private (Admin, BranchHead)
 * @returns { application, document: { metadata + previewUrl + downloadUrl } }
 */
router.get('/:applicationId/documents/:documentId', documentVerificationController.getDocumentDetails);

/**
 * @route PATCH /api/v1/admissions/document-verification/:applicationId/documents/:documentId/verify
 * @description Verify or Reject a document
 * @access Private (Admin, BranchHead)
 * @body { status: "VERIFIED" | "REJECTED" | "UPLOADED", rejectionReason?, rejectionComment? }
 * @returns { applicationId, applicationNo, document, applicationStatus }
 */
router.patch(
    '/:applicationId/documents/:documentId/verify',
    validator.makeValidator('verifyDocument'),
    documentVerificationController.verifyDocument
);

module.exports = router;