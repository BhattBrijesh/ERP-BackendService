const router = require('express').Router();
const {
  updateStudentFeePayment,
  getStudentFeeItems,
  publishFeeStructure,
} = require('./studentFeeItem.controller');
const { validator } = require('@/validators/validator');
const { requireAuth } = require('@/common/middleware/authentication');

//  router.use(requireAuth);

/* ---------------- publish: allot a class's fee structure to all its students ---------------- */
// body: { "classId": "...", "institutionId": "...", "startDate": "2026-04-01" (optional) }
router.post('/publish/:feeStructureId', publishFeeStructure);

/* ---------------- update a stduent fee items by ID ---------------- */
router.patch('/:id', validator.makeValidator('updateStudentFeeItem'), updateStudentFeePayment);

/* ---------------- get stduent fee items by ID ---------------- */
router.get('/', getStudentFeeItems);

module.exports = router;
