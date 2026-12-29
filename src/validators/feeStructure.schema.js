'use strict';

/* ---------------- Reusable field fragments (header level) ---------------- */
const classIdField = {
    type: 'string',
    minLength: 1,
    errorMessage: {
        type: 'classId must be a string',
        minLength: 'classId is required'
    }
};

const gracePeriodField = {
    type: ['string', 'null'],
    errorMessage: {
        type: 'gracePeriod must be a string'
    }
};

const isPublishField = {
    type: 'boolean',
    errorMessage: {
        type: 'isPublish must be true or false'
    }
};

const isActiveField = {
    type: 'boolean',
    errorMessage: {
        type: 'isActive must be true or false'
    }
};

const idField = {
    type: 'integer',
    errorMessage: {
        type: 'id must be a number'
    }
};

const feeCategoryIdField = {
    type: 'string',
    minLength: 1,
    errorMessage: {
        type: 'feeCategoryId must be a string',
        minLength: 'feeCategoryId is required'
    }
};

const feeCategoryNameField = {
    type: 'string',
    minLength: 1,
    errorMessage: {
        type: 'feeCategoryName must be a string',
        minLength: 'feeCategoryName is required'
    }
};

const frequencyField = {
    type: 'string',
    enum: ['ONE_TIME', 'MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY'],
    errorMessage: {
        type: 'frequency must be a string',
        enum: 'frequency must be one of ONE_TIME, MONTHLY, QUARTERLY, HALF_YEARLY, YEARLY'
    }
};

const occurancesField = {
    type: 'integer',
    exclusiveMinimum: 0,
    errorMessage: {
        type: 'occurrences must be a whole number',
        exclusiveMinimum: 'occurrences must be a positive number'
    }
};

const feeAmountField = {
    type: 'number',
    exclusiveMinimum: 0,
    errorMessage: {
        type: 'feeAmount must be a number',
        exclusiveMinimum: 'feeAmount must be a positive number'
    }
};

const isAllowPartialPaymentField = {
    type: 'boolean',
    errorMessage: {
        type: 'isAllowPartialPayment must be true or false'
    }
};

/* ---------------- Single item schema — reused inside the "items" array ---------------- */
const feeStructureItemSchema = {
   type: 'object',
    properties: {
        id: idField,
        feeCategoryId: feeCategoryIdField,
        feeCategoryName: feeCategoryNameField,
        frequency: frequencyField,
        occurrences: occurancesField,
        feeAmount: feeAmountField,
        isAllowPartialPayment: isAllowPartialPaymentField
    },
    required: ['feeCategoryId', 'feeCategoryName', 'frequency', 'occurrences', 'feeAmount', 'isAllowPartialPayment'],
    additionalProperties: false,
    errorMessage: {
        required: {
            feeCategoryId: 'feeCategoryId is required for each item',
            feeCategoryName: 'feeCategoryName is required for each item',
            frequency: 'frequency is required for each item',
            occurrences: 'occurrences is required for each item',
            feeAmount: 'feeAmount is required for each item',
            isAllowPartialPayment: 'isAllowPartialPayment is required for each item'
        },
        additionalProperties: 'Item contains an unexpected field'
    }
};

/* ---------------- CREATE — classId, isPublish, isActive, and at least one item, all required ---------------- */
const createFeeStructureSchema = {
    $id:'createFeeStructure',
    type: 'object',
    properties: {
        classId: classIdField,
        gracePeriod: gracePeriodField,
        isPublish: isPublishField,
        isActive: isActiveField,
        items: {
            type: 'array',
            minItems: 1,
            items: feeStructureItemSchema,
            errorMessage: {
                minItems: 'At least one fee category item is required'
            }
        }
    },
    required: ['classId', 'isPublish', 'isActive', 'items'],
    additionalProperties: false,
    errorMessage: {
        required: {
            classId: 'classId is required',
            isPublish: 'isPublish is required',
            isActive: 'isActive is required',
            items: 'items is required'
        },
        additionalProperties: 'Request contains an unexpected field'
    }
};

/* ---------------- UPDATE — everything optional EXCEPT isActive and isPublish ---------------- */
const updateFeeStructureSchema = {
    $id:'updateFeeStructure',
    type: 'object',
    properties: {
        classId: classIdField,
        gracePeriod: gracePeriodField,
        isPublish: isPublishField,
        isActive: isActiveField,
        items: {
            type: 'array',
            minItems: 1,
            items: feeStructureItemSchema,
            errorMessage: {
                minItems: 'At least one fee category item is required'
            }
        }
    },
    required: ['isPublish', 'isActive'],
    additionalProperties: false,
    errorMessage: {
        required: {
            isPublish: 'isPublish is required',
            isActive: 'isActive is required'
        },
        additionalProperties: 'Request contains an unexpected field'
    }
};

module.exports = {
    createFeeStructureSchema,
    updateFeeStructureSchema
};