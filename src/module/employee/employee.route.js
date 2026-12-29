const router = require('express').Router();
const controller = require('./employee.controller');
const { validator } = require('@/validators/validator');
const { requireAuth } = require('@/common/middleware/authentication');
const checkImmutableFields=require('./checkImmutableFields')
const { authorize } = require('@/common/middleware/authorization');
router.use(requireAuth)

router.use(authorize)
 
router.post(
  '/create',
  validator.makeValidator('createEmployee', 'body'),
  controller.createEmployee
);
router.put(
  '/update/:id',
 
  validator.makeValidator('employeeIdParam', 'params'),
  checkImmutableFields, 
  validator.makeValidator('updateEmployee', 'body'),
  controller.updateEmployee
);
router.put(
  '/update/status/:id',
 
  validator.makeValidator('employeeIdParam', 'params'),
   
  validator.makeValidator('updateEmployeeStatus', 'body'),
  controller.updateEmployeeStatus
);
router.get(
  '/get-by/:id',

  validator.makeValidator('employeeIdParam', 'params'),
  controller.getEmployeeById
);
router.get(
  '/get-all-institute',
  
  validator.makeValidator('listEmployeesQuery', 'query'),
  controller.listEmployees
);
module.exports = router;