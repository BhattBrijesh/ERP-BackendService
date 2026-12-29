const { validator } = require('@/validators/validator');


function buildUpdateData(schemaId, body, { exclude = [], transforms = {}, extra = {} } = {}) {
  const fieldNames = validator
    .getSchemaFieldNames(schemaId)
    .filter((field) => !exclude.includes(field));

  const data = {};

  for (const field of fieldNames) {
    const value = body[field];
    if (value === undefined) continue;

    if (value === null) {
      data[field] = null;
      continue;
    }

    const trimmed = typeof value === 'string' ? value.trim() : value;
    data[field] = transforms[field] ? transforms[field](trimmed) : trimmed;
  }

  return { ...data, ...extra };
}

module.exports = { buildUpdateData };