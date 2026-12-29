const express = require('express');
const router = express.Router();

const instituteRoutes = require('@/module/institute/institute.route');
const branchRoutes = require('@/module/branch/branch.route');
const studentRoutes = require('@/module/student/student.route');
const classRoutes = require('@/module/class/class.route');
const userRoutes = require('@/module/user/user.route');
const feeStructuresRoutes = require('@/module/feeStructure/feeStructure.routes');
const studentFeeItem = require('@/module/studentFeeItem/studentFeeItem.routes.js');
const academicSession = require('@/module/academicSession/acedemicSession.route');
const employee = require('@/module/employee/employee.route');
const applicationRoutes = require('@/module/admission/application/application.routes');
const documentVerificationRoutes = require('@/module/admission/documentVerification/documentVerification.routes');
const applicationRequestRoutes = require('@/module/admission/applicationRequest/applicationRequest.routes');


router.use('/users', userRoutes);
router.use('/institutes', instituteRoutes);
router.use('/branches', branchRoutes);
router.use('/students', studentRoutes);
router.use('/classes', classRoutes);
router.use('/fee-structures', feeStructuresRoutes);
router.use('/student-fee-item', studentFeeItem);
router.use('/academic-sessions', academicSession);
router.use('/employee', employee);
router.use('/admissions/applications', applicationRoutes);
router.use('/admissions/document-verification', documentVerificationRoutes);
router.use('/application-requests', applicationRequestRoutes);

module.exports = router;