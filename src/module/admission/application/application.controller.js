'use strict';

const ApiError = require('@/common/utils/apierror');
const queryService = require('@/services/query.service');
const findOrThrow = require('@/common/utils/findOrThrow');
const { sendSuccess } = require('@/services/response.service');
const { TABLES } = require('@/config/table.config');
const authService = require('@/services/auth.service');

// Added USER_APPLICATION_LINK to connect the guest user to the application
const { 
    APPLICATION, 
    ADMISSION_DOCUMENT, 
    CLASSES, 
    ACADEMIC_SESSION, 
    USER_APPLICATION_LINK 
} = TABLES;

const MANDATORY_DOCUMENTS = [
    'Birth Certificate',
    'Aadhaar Card',
    'Photograph',
    'Address Proof'
];

/**
 * Generates a unique application number in the format APP{YEAR}-{SEQUENCE}
 * e.g., APP2026-0001
 */
const generateApplicationNo = async () => {
    const year = new Date().getFullYear();
    const prefix = `APP${year}-`;
    
    const prisma = queryService.getPrisma();
    const lastApplication = await prisma[APPLICATION].findFirst({
        where: { applicationNo: { startsWith: prefix } },
        orderBy: { applicationNo: 'desc' },
        select: { applicationNo: true }
    });

    let nextNumber = 1;
    if (lastApplication && lastApplication.applicationNo) {
        const parts = lastApplication.applicationNo.split('-');
        const lastSequence = parseInt(parts[1], 10);
        if (!isNaN(lastSequence)) {
            nextNumber = lastSequence + 1;
        }
    }
    return `${prefix}${String(nextNumber).padStart(4, '0')}`;
};

/**
 * Creates a new application, saves documents, creates a guest auth user,
 * and links the user to the application.
 */
const createApplication = async (req, res, next) => {
    try {
        const { 
            classAppliedId, 
            academicSessionId, 
            documents, 
            fatherIsPrimary, 
            motherIsPrimary, 
            ...applicationData 
        } = req.body;

        const createdBy = req.user?.id || 'system';
        const authorization = req.headers.authorization;

        // 1. Validate foreign keys
        await Promise.all([
            findOrThrow(CLASSES, { id: classAppliedId }, { errorCode: 'CLASS_NOT_FOUND', errorMessage: 'Invalid classAppliedId' }),
            findOrThrow(ACADEMIC_SESSION, { id: academicSessionId }, { errorCode: 'SESSION_NOT_FOUND', errorMessage: 'Invalid academicSessionId' })
        ]);

        // 2. Parent Validation
        if (fatherIsPrimary && motherIsPrimary) {
            throw ApiError.badRequest('MULTIPLE_PRIMARY_CONTACTS', 'Both father and mother cannot be set as primary contact. Please select only one.');
        }
        if (!fatherIsPrimary && !motherIsPrimary) {
            throw ApiError.badRequest('NO_PRIMARY_CONTACT', 'At least one parent must be set as the primary contact.');
        }

        // 3. Mandatory Documents Validation
        const providedDocNames = documents.map(doc => doc.documentName);
        const missingDocs = MANDATORY_DOCUMENTS.filter(requiredDoc => !providedDocNames.includes(requiredDoc));
        if (missingDocs.length > 0) {
            throw ApiError.badRequest('MISSING_MANDATORY_DOCUMENTS', `Missing required documents: ${missingDocs.join(', ')}`);
        }

        // 4. Generate App No & Save Application + Documents to DB
        const applicationNo = await generateApplicationNo();
        const prisma = queryService.getPrisma();

        const application = await prisma.$transaction(async (tx) => {
            const newApp = await tx[APPLICATION].create({
                data: { 
                    ...applicationData, 
                    fatherIsPrimary, 
                    motherIsPrimary, 
                    applicationNo, 
                    classAppliedId, 
                    academicSessionId,
                    createdBy 
                }
            });

            if (documents && documents.length > 0) {
                await tx[ADMISSION_DOCUMENT].createMany({
                    data: documents.map(doc => ({
                        applicationId: newApp.id,
                        documentName: doc.documentName,
                        fileUrl: doc.fileUrl || null,
                        fileName: doc.fileName || null,
                        fileSize: doc.fileSize || null,
                        uploadStatus: doc.uploadStatus,
                        verifyStatus: 'Pending'
                    }))
                });
            }

            return newApp;
        });

        // 5. Create Auth User (Guest/Applicant Role)
        const userPayload = {
            fullname: applicationData.fullName,
            email: fatherIsPrimary ? applicationData.fatherEmail : applicationData.motherEmail,
            mobileNumber: applicationData.primaryMobileNumber,
            role: 'GUEST', // Set to guest until they pay and enroll
            countryCode: '+91' // Adjust based on your UI or add countryCode to req.body
        };

        let authResponse;
        try {
            authResponse = await authService.createUser(userPayload, authorization);
        } catch (error) {
            // Rollback Application if Auth fails
            await queryService.remove(APPLICATION, { id: application.id });
            const message = error.response?.data?.message || 'Unable to communicate with authentication service';
            throw ApiError.badRequest('AUTH_USER_CREATION_FAILED', message);
        }

        const userId = authResponse?.data?.id || authResponse?.data?.userId || authResponse?.userId || authResponse?.id;

        if (!userId) {
            await queryService.remove(APPLICATION, { id: application.id });
            throw ApiError.badRequest('AUTH_USER_ID_MISSING', 'Authentication service did not return userId');
        }

        // 6. Create User Application Link (Since Student record does not exist yet)
        try {
            await queryService.create(USER_APPLICATION_LINK, {
                userId,
                applicationId: application.id,
                status: 'ACTIVE',
                createdBy,
                updatedBy: createdBy
            });
        } catch (error) {
            // Rollback Application if Link fails
            await queryService.remove(APPLICATION, { id: application.id });
            throw error;
        }

        // 7. Fetch Final Application
        const finalApplication = await queryService.findFirst(APPLICATION, { id: application.id }, {
            include: { documents: true, userApplicationLinks: true }
        });

        return sendSuccess(res, 201, 'Application created and User registered successfully', finalApplication);
    } catch (error) {
        next(error);
    }
};

/**
 * Updates basic Application details. 
 * Note: Documents are managed via separate endpoints to maintain verification integrity.
 */
const updateApplication = async (req, res, next) => {
    try {
        const { id } = req.params;

        await findOrThrow(APPLICATION, { id }, {
            errorCode: 'APPLICATION_NOT_FOUND',
            errorMessage: 'Application not found'
        });

        if (req.body.classAppliedId) {
            await findOrThrow(CLASSES, { id: req.body.classAppliedId }, {
                errorCode: 'CLASS_NOT_FOUND',
                errorMessage: 'Invalid classAppliedId'
            });
        }

        const updated = await queryService.update(APPLICATION, { id }, req.body);
        return sendSuccess(res, 200, 'Application updated successfully', updated);
    } catch (error) {
        next(error);
    }
};

/**
 * Fetches a single application by ID.
 * Includes the associated documents and user links for the detail view/modal.
 */
const getApplication = async (req, res, next) => {
    try {
        const application = await findOrThrow(APPLICATION, { id: req.params.id }, {
            options: { include: { documents: true, userApplicationLinks: true } },
            errorCode: 'APPLICATION_NOT_FOUND',
            errorMessage: 'Application not found'
        });
        return sendSuccess(res, 200, 'Application retrieved successfully', application);
    } catch (error) {
        next(error);
    }
};

/**
 * Constructs the dynamic where clause for filtering applications based on UI selections.
 */
function buildApplicationWhere(query) {
    const { search, academicSessionId, classAppliedId, status } = query;

    return {
        ...(academicSessionId && { academicSessionId }),
        ...(classAppliedId && { classAppliedId }),
        ...(status && { status }),
        ...(search && {
            OR: [
                { fullName: { contains: search } },
                { applicationNo: { contains: search } }
            ]
        })
    };
}

/**
 * Fetches all applications with support for pagination, search, and dropdown filters.
 */
const getAllApplications = async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        const skip = (pageNumber - 1) * limitNumber;

        const where = buildApplicationWhere(req.query);
        const prisma = queryService.getPrisma();

        const [data, total] = await Promise.all([
            queryService.findAll(APPLICATION, where, {
                skip,
                take: limitNumber,
                orderBy: { createdAt: 'desc' }
            }),
            prisma[APPLICATION].count({ where })
        ]);

        return sendSuccess(res, 200, 'Applications retrieved successfully', {
            data,
            total,
            page: pageNumber,
            limit: limitNumber,
            totalPages: Math.ceil(total / limitNumber)
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Updates the overall status of an application (e.g., Under Review -> Shortlisted).
 */
const updateApplicationStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await findOrThrow(APPLICATION, { id }, {
            errorCode: 'APPLICATION_NOT_FOUND',
            errorMessage: 'Application not found'
        });

        const updated = await queryService.update(APPLICATION, { id }, { status });
        return sendSuccess(res, 200, `Application status updated to ${status} successfully`, updated);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createApplication,
    updateApplication,
    getApplication,
    getAllApplications,
    updateApplicationStatus
};