const express = require('express');
const router = express.Router();
const { requireAuth } = require('@/common/middleware/authentication');
const { validator } = require('@/validators/validator');
const { authorize } = require('@/common/middleware/authorization');

const {
  linkUserStudent,
  getUserStudentLink,
  updateUserStudentLink,
  updateUserStudentLinkStatus,
  getUserEmployeeLink
} = require('./user.controller');
router.use(requireAuth)
router.use(authorize)

router.post('/create/:userid/students', linkUserStudent);
router.get('/get/:userid/students', getUserStudentLink);
router.put('/update/:id/students', updateUserStudentLink);
router.put('/update/:id/status', updateUserStudentLinkStatus)
router.get('/get/:userid/institute', requireAuth, getUserEmployeeLink);


module.exports = router;