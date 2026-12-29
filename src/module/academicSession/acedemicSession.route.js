// src/module/academicSession/academicSession.route.js
const express = require('express');
const router = express.Router();
const controller = require('./academicSession.controller');
const { requireAuth } = require('@/common/middleware/authentication');
const { validator } = require('@/validators/validator');
const { authorize } = require('@/common/middleware/authorization');

router.use(requireAuth)
router.use(authorize)

router.post(
  '/create',
  validator.makeValidator('createAcademicSession', 'body'),
  controller.createAcademicSession
);

router.get(
  '/list',
  validator.makeValidator('listAcademicSessionsQuery', 'query'),
  controller.listAcademicSessions
);

router.get(
  '/:id',
  validator.makeParamValidator('academicSessionIdParam', 'params'),
  controller.getAcademicSession
);

router.patch(
  '/update/:id',
  validator.makeParamValidator('academicSessionIdParam', 'params'),
  validator.makeValidator('updateAcademicSession', 'body'),
  controller.updateAcademicSession
);

router.patch(
  '/update/:id/status',
  validator.makeParamValidator('academicSessionIdParam', 'params'),
  validator.makeValidator('updateAcademicSessionStatus', 'body'),
  controller.updateAcademicSessionStatus
);

module.exports = router;
