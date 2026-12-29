'use strict';

const paidAmountField = {
  type: 'number',
  minimum: 0,
};

const statusField = {
  type: 'string',
  enum: [
    'INITIATED',
    'PENDING',
    'PROCESSING',
    'SUCCESS',
    'FAILED',
    'CANCELLED',
    'REFUNDED',
    'PARTIALLY_COMPLETED'
  ],
};

const updateStudentFeePaymentSchema = {
  $id: 'updateStudentFeeItem',

  type: 'object',

  properties: {
    paidAmount: paidAmountField,
    status: statusField,
  },

  required: [
    'paidAmount',
    'status',
  ],

  additionalProperties: false,
};

module.exports = {
  updateStudentFeePaymentSchema,
};