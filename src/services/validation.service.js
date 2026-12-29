'use strict';

/**
 * Validation Service
 * 
 * Contains reusable validator functions for foreign key references
 * and cross-entity validation. Uses TABLES config and queryService.
 * 
 * All validators:
 * - Accept optional Prisma client for transaction support
 * - Return the found record (useful for getting names/codes)
 * - Throw ApiError.notFound with specific error codes
 * - Handle optional fields gracefully (return null if ID not provided)
 */

const queryService = require('@/services/query.service');
const { TABLES } = require('@/config/table.config');
const ApiError = require('@/common/utils/apierror');

/**
 * Normalizes a mobile number to 10-digit format
 * Removes country code, spaces, dashes, etc.
 * @param {string} mobile - Raw mobile number
 * @returns {string|null} - Normalized 10-digit number or null if invalid
 */
function normalizeMobileNumber(mobile) {
    if (!mobile) return null;
    // Remove all non-digits
    const digits = String(mobile).replace(/\D/g, '');
    // Remove leading country code (91) if present
    const normalized = digits.startsWith('91') && digits.length === 12 
        ? digits.slice(2) 
        : digits;
    // Return only if exactly 10 digits
    return normalized.length === 10 ? normalized : null;
}

/**
 * Normalizes a name for comparison
 * Trims whitespace, collapses repeated spaces, converts to lowercase
 * @param {string} name - Raw name
 * @returns {string|null} - Normalized name or null if invalid
 */
function normalizeName(name) {
    if (!name) return null;
    return String(name).trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Normalizes date of birth to ISO date string (YYYY-MM-DD)
 * @param {string|Date} dob - Date of birth
 * @returns {string|null} - Normalized date string or null if invalid
 */
function normalizeDateOfBirth(dob) {
    if (!dob) return null;
    const date = new Date(dob);
    if (isNaN(date.getTime())) return null;
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

/**
 * Validates institutionId exists
 * @param {string} institutionId - Institution UUID
 * @param {object} client - Optional Prisma client (for transactions)
 * @returns {object|null} - The institution record or null if not provided
 * @throws {ApiError} - INSTITUTION_NOT_FOUND if not found
 */
async function validateInstitutionId(institutionId, client = queryService.getPrisma()) {
    if (!institutionId) return null;
    
    const institution = await queryService.findFirst(TABLES.INSTITUTE, { id: institutionId }, {}, client);
    
    if (!institution) {
        throw ApiError.notFound('INSTITUTION_NOT_FOUND', 'Institution not found');
    }
    
    return institution;
}

/**
 * Validates branchId exists, optionally belongs to institution
 * @param {string} branchId - Branch UUID
 * @param {string} institutionId - Optional institution UUID to verify branch belongs to it
 * @param {object} client - Optional Prisma client (for transactions)
 * @returns {object|null} - The branch record or null if not provided
 * @throws {ApiError} - BRANCH_NOT_FOUND or BRANCH_INSTITUTION_MISMATCH
 */
async function validateBranchId(branchId, institutionId = null, client = queryService.getPrisma()) {
    if (!branchId) return null;
    
    const where = { id: branchId };
    if (institutionId) {
        where.institutionId = institutionId;
    }
    
    const branch = await queryService.findFirst(TABLES.BRANCH, where, {}, client);
    
    if (!branch) {
        if (institutionId) {
            throw ApiError.notFound('BRANCH_INSTITUTION_MISMATCH', 'Branch not found for the given institution');
        }
        throw ApiError.notFound('BRANCH_NOT_FOUND', 'Branch not found');
    }
    
    return branch;
}

/**
 * Validates academicSessionId exists, optionally belongs to branch
 * @param {string} academicSessionId - Academic Session UUID
 * @param {string} branchId - Optional branch UUID to verify session belongs to it
 * @param {object} client - Optional Prisma client (for transactions)
 * @returns {object|null} - The academic session record or null if not provided
 * @throws {ApiError} - ACADEMIC_SESSION_NOT_FOUND or ACADEMIC_SESSION_BRANCH_MISMATCH
 */
async function validateAcademicSessionId(academicSessionId, branchId = null, client = queryService.getPrisma()) {
    if (!academicSessionId) return null;
    
    const where = { id: academicSessionId };
    if (branchId) {
        where.branchId = branchId;
    }
    
    const session = await queryService.findFirst(TABLES.ACADEMIC_SESSION, where, {}, client);
    
    if (!session) {
        if (branchId) {
            throw ApiError.notFound('ACADEMIC_SESSION_BRANCH_MISMATCH', 'Academic session not found for the given branch');
        }
        throw ApiError.notFound('ACADEMIC_SESSION_NOT_FOUND', 'Academic session not found');
    }
    
    return session;
}

/**
 * Validates classAppliedId exists, optionally belongs to branch/institution/session
 * @param {string} classAppliedId - Class UUID
 * @param {object} options - Validation options
 * @param {string} options.branchId - Optional branch UUID
 * @param {string} options.institutionId - Optional institution UUID
 * @param {string} options.academicSessionId - Optional academic session UUID
 * @param {object} client - Optional Prisma client (for transactions)
 * @returns {object|null} - The class record or null if not provided
 * @throws {ApiError} - CLASS_NOT_FOUND or CLASS_MISMATCH variants
 */
async function validateClassAppliedId(classAppliedId, options = {}, client = queryService.getPrisma()) {
    if (!classAppliedId) return null;
    
    const { branchId, institutionId, academicSessionId } = options;
    
    const where = { id: classAppliedId };
    if (branchId) where.branchId = branchId;
    if (institutionId) where.institutionId = institutionId;
    if (academicSessionId) where.academicSessionId = academicSessionId;
    
    const classRecord = await queryService.findFirst(TABLES.CLASSES, where, {}, client);
    
    if (!classRecord) {
        let errorCode = 'CLASS_NOT_FOUND';
        let errorMessage = 'Class not found';
        
        if (branchId && institutionId && academicSessionId) {
            errorCode = 'CLASS_MISMATCH';
            errorMessage = 'Class does not match the given branch, institution, and academic session';
        } else if (branchId && institutionId) {
            errorCode = 'CLASS_BRANCH_INSTITUTION_MISMATCH';
            errorMessage = 'Class not found for the given branch and institution';
        } else if (branchId) {
            errorCode = 'CLASS_BRANCH_MISMATCH';
            errorMessage = 'Class not found for the given branch';
        } else if (academicSessionId) {
            errorCode = 'CLASS_SESSION_MISMATCH';
            errorMessage = 'Class not found for the given academic session';
        }
        
        throw ApiError.notFound(errorCode, errorMessage);
    }
    
    return classRecord;
}

/**
 * Validates all four IDs together with cross-referencing
 * Ensures: branch belongs to institution, session belongs to branch, class belongs to branch/institution/session
 * @param {object} params - Object containing the four IDs
 * @param {string} params.institutionId
 * @param {string} params.branchId
 * @param {string} params.academicSessionId
 * @param {string} params.classAppliedId
 * @param {object} client - Optional Prisma client (for transactions)
 * @returns {object} - Object with all validated records
 * @throws {ApiError} - If any validation fails
 */
async function validateApplicationRequestRefs({ institutionId, branchId, academicSessionId, classAppliedId }, client = queryService.getPrisma()) {
    const results = {};
    
    // 1. Validate institution (if provided)
    if (institutionId) {
        results.institution = await validateInstitutionId(institutionId, client);
    }
    
    // 2. Validate branch belongs to institution (if both provided)
    if (branchId) {
        results.branch = await validateBranchId(branchId, institutionId, client);
    }
    
    // 3. Validate academic session belongs to branch (if both provided)
    if (academicSessionId) {
        results.academicSession = await validateAcademicSessionId(academicSessionId, branchId, client);
    }
    
    // 4. Validate class belongs to branch/institution/session (if provided)
    if (classAppliedId) {
        results.classApplied = await validateClassAppliedId(classAppliedId, {
            branchId,
            institutionId,
            academicSessionId
        }, client);
    }
    
    return results;
}

/**
 * Checks for duplicate application request
 * An application is considered duplicate if:
 * - institutionId, branchId, academicSessionId, classAppliedId match (AND)
 * - fullName (normalized) and dateOfBirth (normalized) match (AND)
 * - Either fatherPrimaryNumber or motherPrimaryNumber matches (OR, normalized)
 * 
 * @param {object} params - Application request data
 * @param {string} params.institutionId
 * @param {string} params.branchId
 * @param {string} params.academicSessionId
 * @param {string} params.classAppliedId
 * @param {string} params.fullName
 * @param {string|Date} params.dateOfBirth
 * @param {string} params.fatherPrimaryNumber
 * @param {string} params.motherPrimaryNumber
 * @param {object} client - Optional Prisma client (for transactions)
 * @returns {object|null} - The existing application if found, null otherwise
 * @throws {ApiError} - DUPLICATE_APPLICATION if duplicate exists
 */
async function checkDuplicateApplicationRequest({
    institutionId,
    branchId,
    academicSessionId,
    classAppliedId,
    fullName,
    dateOfBirth,
    fatherPrimaryNumber,
    motherPrimaryNumber
}, client = queryService.getPrisma()) {
    
    // Normalize input values
    const normalizedName = normalizeName(fullName);
    const normalizedDob = normalizeDateOfBirth(dateOfBirth);
    const normalizedFatherMobile = normalizeMobileNumber(fatherPrimaryNumber);
    const normalizedMotherMobile = normalizeMobileNumber(motherPrimaryNumber);
    
    // Require at least one parent mobile number for duplicate check
    if (!normalizedFatherMobile && !normalizedMotherMobile) {
        return null; // Cannot perform duplicate check without parent mobile
    }
    
    // Build where clause for exact matches (AND conditions)
    const where = {
        institutionId,
        branchId,
        academicSessionId,
        classAppliedId,
        // Use Prisma's raw query for normalized comparison
        // We'll do a two-step: fetch candidates then filter in JS for normalized fields
    };
    
    // First, find candidates matching the exact foreign keys
    const candidates = await client[TABLES.APPLICATION_REQUEST].findMany({
        where: {
            institutionId,
            branchId,
            academicSessionId,
            classAppliedId,
            status: { not: 'DRAFT' } // Only check submitted applications
        },
        select: {
            id: true,
            applicationNo: true,
            fullName: true,
            dateOfBirth: true,
            fatherPrimaryNumber: true,
            motherPrimaryNumber: true
        }
    });
    
    // Filter candidates by normalized name and date of birth
    for (const candidate of candidates) {
        const candidateName = normalizeName(candidate.fullName);
        const candidateDob = normalizeDateOfBirth(candidate.dateOfBirth);
        
        if (candidateName !== normalizedName || candidateDob !== normalizedDob) {
            continue;
        }
        
        // Check parent mobile match (OR condition)
        const candidateFatherMobile = normalizeMobileNumber(candidate.fatherPrimaryNumber);
        const candidateMotherMobile = normalizeMobileNumber(candidate.motherPrimaryNumber);
        
        const fatherMatches = normalizedFatherMobile && candidateFatherMobile === normalizedFatherMobile;
        const motherMatches = normalizedMotherMobile && candidateMotherMobile === normalizedMotherMobile;
        
        if (fatherMatches || motherMatches) {
            // Duplicate found
            throw ApiError.conflict(
                'DUPLICATE_APPLICATION',
                'An application already exists for this student in the selected academic session, branch and class.'
            );
        }
    }
    
    return null;
}

/**
 * Creates a status history entry for ApplicationRequest.statusHistory JSON
 * @param {string} statusCode - Status code from master table
 * @param {string} statusName - Status name from master table
 * @param {string} changedBy - User who changed the status
 * @param {string} [remark] - Optional remark
 * @returns {object} - Status history entry
 */
function createStatusHistoryEntry(statusCode, statusName, changedBy, remark = '') {
    return {
        statusCode,
        statusName,
        changedAt: new Date().toISOString(),
        changedBy,
        remark
    };
}

/**
 * Adds a status history entry to existing statusHistory array
 * @param {Array} statusHistory - Existing status history array
 * @param {string} statusCode - Status code from master table
 * @param {string} statusName - Status name from master table
 * @param {string} changedBy - User who changed the status
 * @param {string} [remark] - Optional remark
 * @returns {Array} - Updated status history array
 */
function addStatusHistoryEntry(statusHistory, statusCode, statusName, changedBy, remark = '') {
    const history = Array.isArray(statusHistory) ? [...statusHistory] : [];
    history.push(createStatusHistoryEntry(statusCode, statusName, changedBy, remark));
    return history;
}

/**
 * Builds the initial status history entry
 * @param {string} status - Initial status (fallback if masterStatus not provided)
 * @param {string} createdBy - User/system who created
 * @param {object} [masterStatus] - Optional master status object { statusCode, statusName }
 * @returns {Array} - Status history array with single entry
 */
function buildInitialStatusHistory(status, createdBy, masterStatus = null) {
    return [{
        statusCode: masterStatus?.statusCode || status,
        statusName: masterStatus?.statusName || status,
        changedAt: new Date().toISOString(),
        changedBy: createdBy,
        remark: 'Application submitted'
    }];
}

module.exports = {
    validateInstitutionId,
    validateBranchId,
    validateAcademicSessionId,
    validateClassAppliedId,
    validateApplicationRequestRefs,
    checkDuplicateApplicationRequest,
    // Export normalization utilities for reuse
    normalizeMobileNumber,
    normalizeName,
    normalizeDateOfBirth,
    // Status history helpers
    createStatusHistoryEntry,
    addStatusHistoryEntry,
    buildInitialStatusHistory
};