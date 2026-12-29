const express = require('express');
const router = express.Router();
const { requireAuth } = require('@/common/middleware/authentication');

const {
  createBranch,
  listBranches,
  getBranch,
  updateBranch,
  updateBranchStatus,
  // bulkCreateBranches,
} = require('./branch.controller');

const { validator } = require('@/validators/validator');
const { authorize } = require('@/common/middleware/authorization');

router.use(requireAuth)
router.use(authorize)

// const multer = require('multer');
// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
// });

// router.post(
//   '/institutions/:institutionId/branches/bulk',
//   upload.single('file'),
//   bulkCreateBranches
// );

router.post(
  '/create',
  validator.makeValidator('createBranch', 'body'),
  createBranch
);

router.get(
  '/get-branches/:institutionId/list',  
  validator.makeParamValidator('institutionIdPathParam', 'params'),
  validator.makeValidator('listBranchesQuery', 'query'),
  listBranches
);

router.get(
  '/get-by/:id',  
  validator.makeParamValidator('branchIdParam', 'params'),
  getBranch
);

router.put(
  '/update/:id',
  validator.makeParamValidator('branchIdParam', 'params'),
  validator.makeValidator('updateBranch', 'body'),
  updateBranch
);

router.patch(
  '/update/:id/status',
  validator.makeParamValidator('branchIdParam', 'params'),
  validator.makeValidator('updateBranchStatus', 'body'),
  updateBranchStatus
);

module.exports = router;
