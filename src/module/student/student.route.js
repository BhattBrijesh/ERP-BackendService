const express = require('express');
const router = express.Router();

const {
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
  updateStudentStatus,
  bulkProcessStudents,
  listStudentsBySession,
} = require('./student.controller');

const { requireAuth } = require('@/common/middleware/authentication');
const { validator } = require('@/validators/validator');
const { authorize } = require('@/common/middleware/authorization');

const multer = require('multer');
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

router.use(requireAuth);
router.use(authorize);

/**
 * POST   /branches/:branchId/students
 * GET    /branches/:branchId/students
 * GET    /students/:id
 * PATCH  /students/:id
 * DELETE /students/:id
 * PATCH  /students/:id/status
 */

router.post('/create/:branchId/student/upload', upload.single('file'), bulkProcessStudents);

router.post('/create/students', validator.makeValidator('createStudent', 'body'), createStudent);

router.get('/students-list', validator.makeValidator('listStudentsQuery', 'query'), listStudents);

router.get(
  '/students/:id',
  requireAuth,
  validator.makeParamValidator('studentIdParam', 'params'),
  getStudent
);

router.get(
  '/students-by-session',
  validator.makeValidator('listStudentsBySessionQuery', 'query'),
  listStudentsBySession
);

router.patch(
  '/update/:id',
  validator.makeParamValidator('studentIdParam', 'params'),
  validator.makeValidator('updateStudent', 'body'),
  updateStudent
);

router.patch(
  '/update/:id/status',
  validator.makeParamValidator('studentIdParam', 'params'),
  validator.makeValidator('updateStudentStatus', 'body'),
  updateStudentStatus
);

module.exports = router;
