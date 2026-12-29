const router = require('express').Router();
const feeStructureController = require('./feeStructure.controller');
 const { validator } = require('@/validators/validator');
const { requireAuth } = require('@/common/middleware/authentication');
const { authorize } = require('@/common/middleware/authorization');
router.use(requireAuth); 
router.use(authorize)

/* ---------------- Creates a new fee structure ---------------- */
router.post('/', 
    validator.makeValidator('createFeeStructure'),
    feeStructureController.createFeeStructure);

/* ---------------- Retrieves all fee structures ---------------- */
router.get('/', feeStructureController.getAllFeeStructure);

/* ---------------- Retrieves a fee structure by ID (with its items) ---------------- */
router.get('/:id', feeStructureController.getFeeStructure);

/* ---------------- Updates an existing fee structure  ---------------- */
router.put('/:id',
    validator.makeValidator('updateFeeStructure'), 
     feeStructureController.updateFeeStructure);

/* ---------------- Publishes a fee structure ---------------- */
router.patch('/:id/publish', feeStructureController.publishFeeStructure);

/* ---------------- Deactivates a fee structure by ID ---------------- */
router.patch('/:id/deactivate', feeStructureController.deactivateFeeStructure);

module.exports = router;