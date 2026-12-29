'use strict';

/**
 * Document Verification Controller (Pre-Admission Flow)
 * 
 * Works with ApplicationRequest.documents JSON column instead of AdmissionDocument table.
 * All document operations happen on the ApplicationRequest table during pre-admission phase.
 * 
 * APIs:
 * 1. GET /api/v1/admissions/document-verification - List applications with documents
 * 2. GET /api/v1/admissions/document-verification/:applicationId - Get document details for an application
 * 3. GET /api/v1/admissions/document-verification/:applicationId/documents/:documentId - Get document with signed URL
 * 4. PATCH /api/v1/admissions/document-verification/:applicationId/documents/:documentId/verify - Verify/Reject document
 */

const ApiError = require('@/common/utils/apierror');
const queryService = require('@/services/query.service');
const findOrThrow = require('@/common/utils/findOrThrow');
const { sendSuccess } = require('@/services/response.service');
const { TABLES } = require('@/config/table.config');
const s3Service = require('@/services/s3.service');
const validationService = require('@/services/validation.service');
const { validator } = require('@/validators/validator');

const { APPLICATION_REQUEST } = TABLES;
const { addStatusHistoryEntry, createStatusHistoryEntry } = validationService;

// Document statuses
const DOCUMENT_STATUSES = ['PENDING', 'UPLOADED', 'VERIFIED', 'REJECTED', 'NOT_REQUIRED'];

/**
 * Fetches applications containing documents for the Document Verification tab.
 * Reads from ApplicationRequest table and documents JSON column.
 * Supports pagination, search, and filtering.
 */
const getDocumentVerifications = async (req, res, next) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            search, 
            classAppliedId, 
            verifyStatus, 
            applicationNo,
            institutionId,
            branchId,
            academicSessionId
        } = req.query;
        
        const skip = (Number(page) - 1) * Number(limit);

        // Build where clause for ApplicationRequest
        const where = {
            status: { not: 'DRAFT' }, // Only non-draft applications
            ...(classAppliedId && { classAppliedId }),
            ...(applicationNo && { applicationNo }),
            ...(institutionId && { institutionId }),
            ...(branchId && { branchId }),
            ...(academicSessionId && { academicSessionId }),
            ...(search && {
                OR: [
                    { fullName: { contains: search } },
                    { applicationNo: { contains: search } }
                ]
            })
        };

        // Apply RBAC scope filter if available
        if (req.auth) {
            const scopeWhere = buildApplicationRequestScopeWhere(req.auth);
            Object.assign(where, scopeWhere);
        }

        const prisma = queryService.getPrisma();

        const [items, total] = await Promise.all([
            prisma[APPLICATION_REQUEST].findMany({
                where,
                skip,
                take: Number(limit),
                orderBy: { submittedAt: 'desc' },
                select: {
                    id: true,
                    applicationNo: true,
                    fullName: true,
                    dateOfBirth: true,
                    gender: true,
                    classAppliedName: true,
                    academicSessionName: true,
                    institutionId: true,
                    branchId: true,
                    academicSessionId: true,
                    classAppliedId: true,
                    status: true,
                    feeStatus: true,
                    provisioningStatus: true,
                    submittedAt: true,
                    documents: true,
                    fatherPrimaryNumber: true,
                    motherPrimaryNumber: true,
                    guardianPrimaryNumber: true
                }
            }),
            prisma[APPLICATION_REQUEST].count({ where })
        ]);

        // Transform items to include document summary
        const transformedItems = items.map(app => ({
            ...app,
            documents: app.documents || [],
            documentCount: (app.documents || []).length,
            verifiedCount: (app.documents || []).filter(d => d.Status === 'VERIFIED').length,
            rejectedCount: (app.documents || []).filter(d => d.Status === 'REJECTED').length,
            pendingCount: (app.documents || []).filter(d => d.Status === 'UPLOADED' || d.Status === 'PENDING').length,
            allMandatoryVerified: checkAllMandatoryVerified(app.documents || [])
        }));

        // Filter by verifyStatus if provided (check if any document has this status)
        let filteredItems = transformedItems;
        if (verifyStatus) {
            filteredItems = transformedItems.filter(app => 
                (app.documents || []).some(d => d.Status === verifyStatus)
            );
        }

        return sendSuccess(res, 200, 'Verifications fetched successfully', {
            items: filteredItems, 
            total: filteredItems.length, 
            page: Number(page), 
            limit: Number(limit), 
            totalPages: Math.ceil(filteredItems.length / Number(limit))
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all documents for a specific application request
 * Returns document list with student/application info
 */
const getApplicationDocuments = async (req, res, next) => {
    try {
        const { applicationId } = req.params;
        
        const prisma = queryService.getPrisma();
        
        const application = await prisma[APPLICATION_REQUEST].findUnique({
            where: { id: applicationId },
            select: {
                id: true,
                applicationNo: true,
                fullName: true,
                dateOfBirth: true,
                gender: true,
                classAppliedName: true,
                academicSessionName: true,
                institutionId: true,
                branchId: true,
                academicSessionId: true,
                classAppliedId: true,
                status: true,
                feeStatus: true,
                provisioningStatus: true,
                submittedAt: true,
                documents: true,
                fatherName: true,
                motherName: true,
                fatherPrimaryNumber: true,
                motherPrimaryNumber: true,
                guardianName: true,
                guardianPrimaryNumber: true
            }
        });

        if (!application) {
            throw ApiError.notFound('APPLICATION_NOT_FOUND', 'Application request not found');
        }

        // Apply RBAC scope check
        if (req.auth) {
            await checkApplicationRequestAccess(req.auth, application);
        }

        const documents = application.documents || [];

        return sendSuccess(res, 200, 'Application documents retrieved successfully', {
            application: {
                id: application.id,
                applicationNo: application.applicationNo,
                fullName: application.fullName,
                dateOfBirth: application.dateOfBirth,
                gender: application.gender,
                classAppliedName: application.classAppliedName,
                academicSessionName: application.academicSessionName,
                institutionId: application.institutionId,
                branchId: application.branchId,
                academicSessionId: application.academicSessionId,
                classAppliedId: application.classAppliedId,
                status: application.status,
                feeStatus: application.feeStatus,
                provisioningStatus: application.provisioningStatus,
                submittedAt: application.submittedAt,
                fatherName: application.fatherName,
                motherName: application.motherName,
                fatherPrimaryNumber: application.fatherPrimaryNumber,
                motherPrimaryNumber: application.motherPrimaryNumber,
                guardianName: application.guardianName,
                guardianPrimaryNumber: application.guardianPrimaryNumber
            },
            documents,
            documentCount: documents.length,
            verifiedCount: documents.filter(d => d.Status === 'VERIFIED').length,
            rejectedCount: documents.filter(d => d.Status === 'REJECTED').length,
            pendingCount: documents.filter(d => d.Status === 'UPLOADED' || d.Status === 'PENDING').length,
            allMandatoryVerified: checkAllMandatoryVerified(documents)
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get a specific document with signed URL for preview/download
 * Finds the document in ApplicationRequest.documents JSON array
 */
const getDocumentDetails = async (req, res, next) => {
    try {
        const { applicationId, documentId } = req.params;
        
        const prisma = queryService.getPrisma();
        
        const application = await prisma[APPLICATION_REQUEST].findUnique({
            where: { id: applicationId },
            select: {
                id: true,
                applicationNo: true,
                fullName: true,
                dateOfBirth: true,
                gender: true,
                classAppliedName: true,
                academicSessionName: true,
                institutionId: true,
                branchId: true,
                documents: true,
                status: true
            }
        });

        if (!application) {
            throw ApiError.notFound('APPLICATION_NOT_FOUND', 'Application request not found');
        }

        // Apply RBAC scope check
        if (req.auth) {
            await checkApplicationRequestAccess(req.auth, application);
        }

        // Find the specific document in the JSON array
        const documents = application.documents || [];
        const document = documents.find(d => d.id === documentId);

        if (!document) {
            throw ApiError.notFound('DOCUMENT_NOT_FOUND', 'Document not found in this application');
        }

        // Generate signed URL for the document
        let signedUrl = null;
        let downloadUrl = null;
        
        try {
            // Preview URL (inline)
            signedUrl = await s3Service.generateSignedUrl(document.fileKey, {
                expiresIn: 3600, // 1 hour
                responseContentDisposition: `inline; filename="${document.fileName}"`
            });
            
            // Download URL (attachment)
            downloadUrl = await s3Service.generateSignedUrl(document.fileKey, {
                expiresIn: 3600,
                responseContentDisposition: `attachment; filename="${document.fileName}"`
            });
        } catch (s3Error) {
            // S3 might not be configured - return document info without URLs
            console.warn('S3 signed URL generation failed:', s3Error.message);
        }

        return sendSuccess(res, 200, 'Document details retrieved successfully', {
            application: {
                id: application.id,
                applicationNo: application.applicationNo,
                fullName: application.fullName,
                dateOfBirth: application.dateOfBirth,
                gender: application.gender,
                classAppliedName: application.classAppliedName,
                academicSessionName: application.academicSessionName,
                institutionId: application.institutionId,
                branchId: application.branchId,
                status: application.status
            },
            document: {
                id: document.id,
                documentName: document.documentName,
                isRequired: document.isRequired,
                fileName: document.fileName,
                fileKey: document.fileKey,
                fileSize: document.fileSize,
                uploadedAt: document.uploadedAt,
                Status: document.Status,
                verifiedAt: document.verifiedAt,
                verifiedBy: document.verifiedBy,
                rejectionReason: document.rejectionReason,
                rejectionComment: document.rejectionComment,
                previewUrl: signedUrl,
                downloadUrl: downloadUrl
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Verify or Reject a document in ApplicationRequest.documents JSON array
 * Updates only the selected document, preserves all others
 */
const verifyDocument = async (req, res, next) => {
    try {
        const { applicationId, documentId } = req.params;
        const { status, rejectionReason, rejectionComment, statusCode, statusName } = req.body;
        
        // Get authenticated user ID (fallback to 'admin' if not available)
        const verifiedBy = (req.user && req.user.id) ? req.user.id : 'admin';

        // Validate status
        if (!status || !DOCUMENT_STATUSES.includes(status)) {
            throw ApiError.badRequest('INVALID_STATUS', `Status must be one of: ${DOCUMENT_STATUSES.join(', ')}`);
        }

        // Business rule: Rejection must have a reason
        if (status === 'REJECTED' && !rejectionReason) {
            throw ApiError.badRequest(
                'REJECTION_REASON_REQUIRED', 
                'Rejection reason is required when rejecting a document'
            );
        }

        const prisma = queryService.getPrisma();

        // Use transaction to handle concurrent updates safely
        const updatedApplication = await prisma.$transaction(async (tx) => {
            // Fetch current application with documents
            const application = await tx[APPLICATION_REQUEST].findUnique({
                where: { id: applicationId },
                select: { 
                    id: true, 
                    applicationNo: true, 
                    documents: true,
                    status: true,
                    statusHistory: true,
                    provisioningStatus: true
                }
            });

            if (!application) {
                throw ApiError.notFound('APPLICATION_NOT_FOUND', 'Application request not found');
            }

            // Check if application has been converted to permanent Application
            if (application.provisioningStatus === 'COMPLETED') {
                throw ApiError.badRequest(
                    'APPLICATION_ALREADY_CONVERTED',
                    'Cannot modify documents after application has been permanently converted'
                );
            }

            // Find and update the specific document
            const documents = application.documents || [];
            const documentIndex = documents.findIndex(d => d.id === documentId);

            if (documentIndex === -1) {
                throw ApiError.notFound('DOCUMENT_NOT_FOUND', 'Document not found in this application');
            }

            const document = documents[documentIndex];

            // Prevent updating to the SAME status
            if (document.Status === status) {
                throw ApiError.badRequest(
                    'SAME_STATUS_UPDATE', 
                    `Document is already ${status.toLowerCase()}. Cannot update to the same status.`
                );
            }

            // Update the document
            const now = new Date().toISOString();
            const updatedDocument = {
                ...document,
                Status: status,
                ...(status === 'VERIFIED' && { 
                    verifiedAt: now,
                    verifiedBy,
                    rejectionReason: null,
                    rejectionComment: null
                }),
                ...(status === 'REJECTED' && { 
                    rejectionReason,
                    rejectionComment: rejectionComment || null,
                    // Keep verifiedAt/verifiedBy as they were (don't clear on rejection)
                }),
                ...(status === 'UPLOADED' && {
                    // Allow resetting to UPLOADED (e.g., after rejection and re-upload)
                    verifiedAt: null,
                    verifiedBy: null,
                    rejectionReason: null,
                    rejectionComment: null
                })
            };

            // Replace the document in the array
            const updatedDocuments = [...documents];
            updatedDocuments[documentIndex] = updatedDocument;

            // Check if all mandatory documents are verified
            const allMandatoryVerified = checkAllMandatoryVerified(updatedDocuments);
            
            // Determine new application status based on document verification
            let newApplicationStatus = application.status;
            if (allMandatoryVerified && application.status === 'SUBMITTED') {
                newApplicationStatus = 'DOCUMENTS_VERIFIED';
            }

            // Get master status code/name (from request body or use status as fallback)
            // Request body can include: { status, statusCode, statusName, rejectionReason, rejectionComment }
            const statusCode = req.body?.statusCode || newApplicationStatus;
            const statusName = req.body?.statusName || newApplicationStatus;

            // Update the application
            const updated = await tx[APPLICATION_REQUEST].update({
                where: { id: applicationId },
                data: {
                    documents: updatedDocuments,
                    status: newApplicationStatus,
                    updatedBy: verifiedBy,
                    // Add to status history if status changed
                    ...(newApplicationStatus !== application.status && {
                        statusHistory: addStatusHistoryEntry(
                            application.statusHistory,
                            statusCode,
                            statusName,
                            verifiedBy,
                            `All mandatory documents verified`
                        )
                    })
                },
                select: {
                    id: true,
                    applicationNo: true,
                    documents: true,
                    status: true,
                    updatedAt: true
                }
            });

            return { updated, updatedDocument };
        });

        return sendSuccess(res, 200, `Document ${status.toLowerCase()} successfully`, {
            applicationId: updatedApplication.updated.id,
            applicationNo: updatedApplication.updated.applicationNo,
            document: updatedApplication.updatedDocument,
            applicationStatus: updatedApplication.updated.status
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Check if all mandatory documents are verified
 * @param {Array} documents - Documents array
 * @returns {boolean}
 */
function checkAllMandatoryVerified(documents) {
    if (!documents || !Array.isArray(documents) || documents.length === 0) {
        return false;
    }
    
    const mandatoryDocs = documents.filter(d => d.isRequired === true);
    if (mandatoryDocs.length === 0) {
        return false;
    }
    
    return mandatoryDocs.every(d => d.Status === 'VERIFIED');
}

/**
 * Build scope where clause for ApplicationRequest based on user role
 * @param {object} auth - Auth scope from authorization middleware
 * @returns {object} Prisma where clause
 */
function buildApplicationRequestScopeWhere(auth) {
    const scopeWhere = {};
    
    if (auth.role === 'ADMIN') {
        if (auth.institutionIds && auth.institutionIds.length > 0) {
            scopeWhere.institutionId = { in: auth.institutionIds };
        }
    } else if (auth.role === 'BRANCHHEAD') {
        if (auth.branchIds && auth.branchIds.length > 0) {
            scopeWhere.branchId = { in: auth.branchIds };
        }
    } else if (auth.role === 'TEACHER') {
        // Teachers typically don't verify documents, but if they do, limit to their classes
        if (auth.classIds && auth.classIds.length > 0) {
            scopeWhere.classAppliedId = { in: auth.classIds };
        }
    }
    
    return scopeWhere;
}

/**
 * Check if user has access to the application request
 * @param {object} auth - Auth scope
 * @param {object} application - Application request record
 * @throws {ApiError} - If access denied
 */
async function checkApplicationRequestAccess(auth, application) {
    if (auth.role === 'SUPERADMIN') return; // Superadmin has access to all
    
    if (auth.role === 'ADMIN') {
        if (auth.institutionIds && auth.institutionIds.length > 0) {
            if (!application.institutionId || !auth.institutionIds.includes(application.institutionId)) {
                throw ApiError.forbidden('ACCESS_DENIED', 'You do not have access to this institution');
            }
        }
    } else if (auth.role === 'BRANCHHEAD') {
        if (auth.branchIds && auth.branchIds.length > 0) {
            if (!application.branchId || !auth.branchIds.includes(application.branchId)) {
                throw ApiError.forbidden('ACCESS_DENIED', 'You do not have access to this branch');
            }
        }
    } else if (auth.role === 'TEACHER') {
        if (auth.classIds && auth.classIds.length > 0) {
            if (!application.classAppliedId || !auth.classIds.includes(application.classAppliedId)) {
                throw ApiError.forbidden('ACCESS_DENIED', 'You do not have access to this class');
            }
        }
    }
}

module.exports = {
    getDocumentVerifications,
    getApplicationDocuments,
    getDocumentDetails,
    verifyDocument,
    checkAllMandatoryVerified
};