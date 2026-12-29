'use strict';

/**
 * ApplicationRequest Routes
 * 
 * Public APIs - No authentication required
 * 
 * Routes:
 * POST /api/v1/application-requests           - Create application request
 * POST /api/v1/admission-access/parent        - Parent lookup by mobile
 * POST /api/v1/admission-access/applicant     - Applicant lookup by application number
 */

const router = require('express').Router();
const applicationRequestController = require('./applicationRequest.controller');
const { validator } = require('@/validators/validator');

/**
 * @route POST /api/v1/application-requests
 * @description Create a new application request (pre-admission form)
 * @access Public
 * @body Application request data
 * @returns { applicationNo, status, feeStatus, provisioningStatus, submittedAt, message }
 */
router.post(
    '/',
    validator.makeValidator('createApplicationRequest'),
    applicationRequestController.createApplicationRequest
);

/**
 * @route POST /api/v1/admission-access/parent
 * @description Lookup applications by parent's primary mobile number
 * @access Public
 * @body { primaryMobileNumber }
 * @returns { items: [{ applicationNo, fullName, status, feeStatus, classAppliedName, academicSessionName, submittedAt }], total }
 */
router.post(
    '/admission-access/parent',
    validator.makeValidator('parentApplicationLookup'),
    applicationRequestController.parentApplicationLookup
);

/**
 * @route POST /api/v1/admission-access/applicant
 * @description Lookup application by application number
 * @access Public
 * @body { applicationNo }
 * @returns { applicationNo, fullName, dateOfBirth, gender, classAppliedName, academicSessionName, status, feeStatus, submittedAt }
 */
router.post(
    '/admission-access/applicant',
    validator.makeValidator('applicantApplicationLookup'),
    applicationRequestController.applicantApplicationLookup
);

module.exports = router;