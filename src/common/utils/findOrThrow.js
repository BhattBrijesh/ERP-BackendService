'use strict';

const queryService = require('@/services/query.service');
const ApiError = require('@/common/utils/apierror');

async function findOrThrow(table, where, opts = {}) {
    const { options = {}, errorCode, errorMessage } = opts;

    const record = await queryService.findFirst(table, where, options);

    if (!record) {
        throw ApiError.notFound(
            errorCode || `${String(table).toUpperCase()}_NOT_FOUND`,
            errorMessage || `${table} not found`
        );
    }

    return record;
}

module.exports = findOrThrow;