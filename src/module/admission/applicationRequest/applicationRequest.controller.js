'use strict';

/**
 * ApplicationRequest Controller
 * 
 * Handles pre-admission form submission and public lookup APIs.
 * These APIs do NOT require authentication (public access).
 * 
 * APIs:
 * 1. POST /api/v1/application-requests - Create application request
 * 2. POST /api/v1/admission-access/parent - Parent lookup by mobile
 * 3. POST /api/v1/admission-access/applicant - Applicant lookup by application number
 */

const ApiError = require('@/common/utils/apierror');
const queryService = require('@/services/query.service');
const validationService = require('@/services/validation.service');
const { sendSuccess } = require('@/services/response.service');
const { TABLES } = require('@/config/table.config');
const { validator } = require('@/validators/validator');
const { v4: uuidv4 } = require('uuid');

const { APPLICATION_REQUEST } = TABLES;
const { 
    normalizeMobileNumber,
    buildInitialStatusHistory
} = validationService;

// Mandatory documents for submission (can be configured)
const MANDATORY_DOCUMENTS = [
    'Birth Certificate',
    'Aadhaar Card',
    'Photograph',
    'Address Proof'
];

// Document statuses
const DOCUMENT_STATUSES = ['PENDING', 'UPLOADED', 'VERIFIED', 'REJECTED', 'NOT_REQUIRED'];

/**
 * Generates a unique application number in the format APPREQ{YEAR}-{SEQUENCE}
 * e.g., APPREQ2026-0001
 */
const generateApplicationRequestNo = async () => {
    const year = new Date().getFullYear();
    const prefix = `APPREQ${year}-`;
    
    const prisma = queryService.getPrisma();
    const lastRequest = await prisma[APPLICATION_REQUEST].findFirst({
        where: { applicationNo: { startsWith: prefix } },
        orderBy: { applicationNo: 'desc' },
        select: { applicationNo: true }
    });

    let nextNumber = 1;
    if (lastRequest && lastRequest.applicationNo) {
        const parts = lastRequest.applicationNo.split('-');
        const lastSequence = parseInt(parts[1], 10);
        if (!isNaN(lastSequence)) {
            nextNumber = lastSequence + 1;
        }
    }
    return `${prefix}${String(nextNumber).padStart(4, '0')}`;
}

/**
 * Transforms frontend document array to backend storage format
 * Generates UUID, required flag, upload timestamp and initial status
 * @param {Array} documents - Frontend documents array
 * @param {string} applicationNo - Application number (unused but kept for future)
 * @returns {Array} Transformed documents array
 */
function transformDocumentsForStorage(documents, applicationNo) {
    if (!documents || !Array.isArray(documents)) {
        return [];
    }
    
    const now = new Date().toISOString();
    
    return documents.map(doc => {
        // Determine if document is mandatory
        const isRequired = MANDATORY_DOCUMENTS.includes(doc.documentName);
        
        // Initial status: UPLOADED since frontend has already uploaded to S3
        const initialStatus = isRequired ? 'UPLOADED' : 'NOT_REQUIRED';
        
        return {
            id: uuidv4(),
            documentName: doc.documentName,
            isRequired,
            fileName: doc.fileName,
            fileKey: doc.fileKey,
            fileSize: Number(doc.fileSize),
            uploadedAt: now,
            Status: initialStatus,
            verifiedAt: null,
            verifiedBy: null,
            rejectionReason: null,
            rejectionComment: null
        };
    });
}

/**
 * Validates mandatory documents are present in the transformed array
 * @param {Array} documents - Transformed documents array
 * @throws {ApiError} - If mandatory documents missing
 */
function validateMandatoryDocuments(documents) {
    if (!documents || !Array.isArray(documents) || documents.length === 0) {
        throw ApiError.badRequest('MISSING_DOCUMENTS', 'Documents array is required');
    }
    
    const uploadedDocNames = documents
        .filter(doc => doc.Status === 'UPLOADED' || doc.Status === 'VERIFIED')
        .map(doc => doc.documentName);
    
    const missingDocs = MANDATORY_DOCUMENTS.filter(
        requiredDoc => !uploadedDocNames.includes(requiredDoc)
    );
    
    if (missingDocs.length > 0) {
        throw ApiError.badRequest(
            'MISSING_MANDATORY_DOCUMENTS', 
            `Missing required documents: ${missingDocs.join(', ')}`
        );
    }
}

/**
 * Validates S3 file keys format and basic requirements
 * @param {Array} documents - Frontend documents array
 * @throws {ApiError} - If file keys are invalid
 */
function validateS3FileKeys(documents) {
    for (const doc of documents) {
        if (!doc.fileKey || !doc.fileKey.startsWith('admissions/')) {
            throw ApiError.badRequest('INVALID_FILE_KEY', `Invalid fileKey for document ${doc.documentName}: must start with 'admissions/'`);
        }
        if (!doc.fileSize || doc.fileSize <= 0) {
            throw ApiError.badRequest('INVALID_FILE_SIZE', `Invalid fileSize for document ${doc.documentName}`);
        }
    }
}

/**
 * POST /api/v1/application-requests
 * Creates a new application request (pre-admission form)
 * Public API - no authentication required
 */
const createApplicationRequest = async (req, res, next) => {
    try {
        const requestData = req.body;
        const createdBy = 'applicant'; // Public submission

        // 1. Validate S3 file keys format (basic validation on frontend data)
        validateS3FileKeys(requestData.documents);

        // 2. Validate foreign key references (institution, branch, session, class)
        // This ensures all referenced entities exist and are properly linked
        const { 
            institutionId, 
            branchId, 
            academicSessionId, 
            classAppliedId,
            fullName,
            dateOfBirth,
            fatherPrimaryNumber,
            motherPrimaryNumber
        } = requestData;
        
        await validationService.validateApplicationRequestRefs({
            institutionId,
            branchId,
            academicSessionId,
            classAppliedId
        });

        // 3. Check for duplicate application
        // This prevents multiple submissions for the same student in the same scope
        await validationService.checkDuplicateApplicationRequest({
            institutionId,
            branchId,
            academicSessionId,
            classAppliedId,
            fullName,
            dateOfBirth,
            fatherPrimaryNumber,
            motherPrimaryNumber
        });

        // 3. Generate application number
        const applicationNo = await generateApplicationRequestNo();

        // 4. Validate and transform documents
        // Transform frontend documents to backend storage format
        const transformedDocuments = transformDocumentsForStorage(requestData.documents, applicationNo);
        
        // Validate mandatory documents on transformed array
        validateMandatoryDocuments(transformedDocuments);

        // 5. Prepare data for insertion
        const now = new Date();
        const statusHistory = buildInitialStatusHistory('SUBMITTED', createdBy);

        const dataToCreate = {
            ...requestData,
            dateOfBirth: requestData.dateOfBirth
            ? new Date(requestData.dateOfBirth)
            : null,
    
        intendedStartDate: requestData.intendedStartDate
            ? new Date(requestData.intendedStartDate)
            : null,
            applicationNo,
            status: 'SUBMITTED',
            feeStatus: 'UNPAID',
            provisioningStatus: 'PENDING',
            statusHistory,
            documents: transformedDocuments, // Store transformed documents
            submittedAt: now,
            createdBy,
            updatedBy: createdBy
        };

        // 6. Create application request in database
        const prisma = queryService.getPrisma();
        const applicationRequest = await prisma[APPLICATION_REQUEST].create({
            data: dataToCreate
        });

        // 7. Return response with application number and confirmation
        // Sanitize sensitive data from response
        const responseData = validator.validate('applicationRequestResponse', {
            ...applicationRequest,
          
            aadhaarNumber: undefined,
            fatherPrimaryNumber: undefined,
            fatherSecondaryNumber: undefined,
            motherPrimaryNumber: undefined,
            motherSecondaryNumber: undefined,
            guardianPrimaryNumber: undefined,
            guardianSecondaryNumber: undefined
        });

        return sendSuccess(res, 201, 'Application request submitted successfully', {
            applicationNo: applicationRequest.applicationNo,
            status: applicationRequest.status,
            feeStatus: applicationRequest.feeStatus,
            provisioningStatus: applicationRequest.provisioningStatus,
            submittedAt: applicationRequest.submittedAt,
            message: 'Your application has been submitted. Please save your application number for future reference.'
        });

    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/v1/admission-access/parent
 * Parent lookup by primary mobile number
 * Public API - no authentication required
 * Returns all authorized applications linked to the mobile number
 */
const parentApplicationLookup = async (req, res, next) => {
    try {
        const { primaryMobileNumber } = req.body;
        
        // Normalize the input mobile number
        const normalizedMobile = normalizeMobileNumber(primaryMobileNumber);
        
        if (!normalizedMobile) {
            throw ApiError.badRequest('INVALID_MOBILE_NUMBER', 'Please provide a valid 10-digit mobile number');
        }

        const prisma = queryService.getPrisma();

        // Search across all three primary number fields using OR condition
        // Only return non-draft applications (status !== 'DRAFT')
        const applications = await prisma[APPLICATION_REQUEST].findMany({
            where: {
                OR: [
                    { fatherPrimaryNumber: normalizedMobile },
                    { motherPrimaryNumber: normalizedMobile },
                    { guardianPrimaryNumber: normalizedMobile }
                ],
                status: { not: 'DRAFT' }
            },
            select: {
                applicationNo: true,
                fullName: true,
                status: true,
                feeStatus: true,
                classAppliedName: true,
                academicSessionName: true,
                submittedAt: true,
                // Include primary numbers to verify ownership
                fatherPrimaryNumber: true,
                motherPrimaryNumber: true,
                guardianPrimaryNumber: true
            },
            orderBy: { submittedAt: 'desc' }
        });

        // Deduplicate by applicationNo (in case same number matches multiple fields)
        const uniqueApplications = [];
        const seenApplicationNos = new Set();
        
        for (const app of applications) {
            if (!seenApplicationNos.has(app.applicationNo)) {
                seenApplicationNos.add(app.applicationNo);
                
                // Verify the mobile matches at least one primary number field
                const matchesFather = app.fatherPrimaryNumber === normalizedMobile;
                const matchesMother = app.motherPrimaryNumber === normalizedMobile;
                const matchesGuardian = app.guardianPrimaryNumber === normalizedMobile;
                
                if (matchesFather || matchesMother || matchesGuardian) {
                    // Return only safe, non-sensitive fields
                    uniqueApplications.push({
                        applicationNo: app.applicationNo,
                        fullName: app.fullName,
                        status: app.status,
                        feeStatus: app.feeStatus,
                        classAppliedName: app.classAppliedName,
                        academicSessionName: app.academicSessionName,
                        submittedAt: app.submittedAt
                    });
                }
            }
        }

        // Validate response structure
        const responseData = validator.validate('parentLookupListResponse', {
            items: uniqueApplications,
            total: uniqueApplications.length
        });

        return sendSuccess(res, 200, 'Applications retrieved successfully', responseData);

    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/v1/admission-access/applicant
 * Applicant lookup by application number
 * Public API - no authentication required
 * Returns minimal non-sensitive status information
 */
const applicantApplicationLookup = async (req, res, next) => {
    try {
        const { applicationNo } = req.body;
        
        if (!applicationNo || typeof applicationNo !== 'string') {
            throw ApiError.badRequest('INVALID_APPLICATION_NUMBER', 'Application number is required');
        }

        const prisma = queryService.getPrisma();

        // Find application by application number
        const application = await prisma[APPLICATION_REQUEST].findUnique({
            where: { applicationNo },
            select: {
                applicationNo: true,
                fullName: true,
                dateOfBirth: true,
                gender: true,
                classAppliedName: true,
                academicSessionName: true,
                status: true,
                feeStatus: true,
                submittedAt: true
            }
        });

        if (!application) {
            throw ApiError.notFound('APPLICATION_NOT_FOUND', 'Application not found');
        }

        // Return only minimal, non-sensitive status information
        // No Aadhaar, no mobile numbers, no addresses, no documents
        const responseData = validator.validate('applicantLookupResponse', {
            applicationNo: application.applicationNo,
            fullName: application.fullName,
            dateOfBirth: application.dateOfBirth,
            gender: application.gender,
            classAppliedName: application.classAppliedName,
            academicSessionName: application.academicSessionName,
            status: application.status,
            feeStatus: application.feeStatus,
            submittedAt: application.submittedAt
        });

        return sendSuccess(res, 200, 'Application status retrieved successfully', responseData);

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createApplicationRequest,
    parentApplicationLookup,
    applicantApplicationLookup
};