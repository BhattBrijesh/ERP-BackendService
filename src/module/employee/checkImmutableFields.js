'use strict';

const queryService = require('@/services/query.service');
const ApiError = require('@/common/utils/apierror');
const { TABLES } = require('@/config/table.config');

// Only employeeCode is immutable .
// Aadhaar / PAN / UAN / EPF / Biometric can be updated.
const NON_UPDATABLE_FIELDS = [];

async function checkImmutableFields(req, res, next) {
  try {
    const body = req.body ?? {};

    const blocked = NON_UPDATABLE_FIELDS.filter((field) =>
      Object.prototype.hasOwnProperty.call(body, field)
    );

    if (blocked.length > 0) {
      throw ApiError.badRequest(
        'EMPLOYEE_FIELDS_NOT_UPDATABLE',
        `${blocked.join(', ')} cannot be updated`
      );
    }

    const { id } = req.params;
    const { employeeCode } = body;

    if (employeeCode === undefined) {
      return next();
    }

    const existing = await queryService.findFirst(TABLES.EMPLOYEE, { id });

    if (!existing) {
      throw ApiError.notFound('EMPLOYEE_NOT_FOUND', 'Employee not found');
    }

    if (String(employeeCode).trim() !== existing.employeeCode) {
      throw ApiError.badRequest(
        'EMPLOYEE_CODE_IMMUTABLE',
        'Employee code cannot be updated'
      );
    }

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = checkImmutableFields;