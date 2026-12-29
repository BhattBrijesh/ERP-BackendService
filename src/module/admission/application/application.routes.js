const router = require('express').Router();
const applicationController = require('./application.controller');
const { validator } = require('@/validators/validator');
const { requireAuth } = require('@/common/middleware/authentication');
const { authorize } = require('@/common/middleware/authorization');

// router.use(requireAuth);
// router.use(authorize);

router.post(
  '/',
  validator.makeValidator('createApplication'),
  applicationController.createApplication
);

router.get('/', applicationController.getAllApplications);

router.get('/:id', applicationController.getApplication);

router.put(
  '/:id',
  validator.makeValidator('updateApplication'),
  applicationController.updateApplication
);

router.patch(
  '/:id/status',
  validator.makeValidator('updateApplicationStatus'),
  applicationController.updateApplicationStatus
);

module.exports = router;
