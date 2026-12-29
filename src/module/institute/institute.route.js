const express = require('express');
const router = express.Router();
const { requireAuth } = require('@/common/middleware/authentication');



const {
  createInstitution,
  getInstitution,
  updateInstitution,
  listInstitutions,
  getInstitutionOverview,
  updateInstitutionStatus
} = require('./institute.controller');

const { validator } = require('@/validators/validator');
const { authorize } = require('@/common/middleware/authorization'); 
router.use(requireAuth)
router.use(authorize)

router.post(
  '/create',
  validator.makeValidator('createInstitution', 'body'),
  createInstitution
);

router.get(
  '/get-all-institutions',
  validator.makeValidator('listInstitutionsQuery', 'query'),
  listInstitutions
);

router.get(
  '/by-id/:id',
  validator.makeParamValidator('institutionIdParam', 'params'),
  getInstitution
);

router.put(
  '/update/:id',
  validator.makeParamValidator('institutionIdParam', 'params'),
  validator.makeValidator('updateInstitution', 'body'),
  updateInstitution
);

router.put(
  '/update/:id/status',
  validator.makeParamValidator('institutionIdParam', 'params'),
  validator.makeValidator('updateInstitution', 'body'),
  updateInstitutionStatus
);

router.get(
  '/institutions/:id/overview',
  validator.makeParamValidator('institutionIdParam', 'params'),
  getInstitutionOverview
);

module.exports = router;
