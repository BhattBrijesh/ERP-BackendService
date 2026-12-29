const express = require('express');
const router = express.Router();
const controller = require('./class.controller');
const { requireAuth } = require('@/common/middleware/authentication');
const { validator } = require('@/validators/validator');
const { authorize } = require('@/common/middleware/authorization');

router.use(requireAuth);
router.use(authorize)

router.post('/create', validator.makeValidator('createClass', 'body'), controller.createClass);

router.get(
  '/get-by/:id/class',
  validator.makeParamValidator('classIdParam', 'params'),
  controller.getClassById
);

router.get(
  '/all-classes/list',
  validator.makeValidator('listClassesQuery', 'query'),
  controller.listClasses
);

router.patch(
  '/class/:id',
  validator.makeParamValidator('classIdParam', 'params'),
  validator.makeValidator('updateClass', 'body'),
  controller.updateClass
);

router.patch(
  '/classes/:id/status',
  validator.makeParamValidator('classIdParam', 'params'),
  validator.makeValidator('updateClassStatus', 'body'),
  controller.updateClassStatus
);

router.get(
  '/search',
  validator.makeValidator('searchClassesQuery', 'query'),
  controller.searchClasses
);

module.exports = router;
