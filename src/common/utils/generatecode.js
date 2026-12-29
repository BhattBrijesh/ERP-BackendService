const crypto = require('crypto');
const queryService = require('@/services/query.service');

/**
 * @param {string|number} value1
 * @param {string|number} value2
 * @param {string|number} value3
 * @param {string} table -
 * @param {number} [maxAttempts=10]
 */
async function generateCode(value1, value2, table,branchId, maxAttempts = 10) {
  const extractPrefix = (value) => {
    if (value === undefined || value === null || value === '') return '';

    const letters = String(value)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, '');

    if (letters.length <= 2) return letters;
    return letters.slice(0, Math.min(3, letters.length));
  };

  const part1 = extractPrefix(value1);
  const part2 = extractPrefix(value2);

  const base = [part1, part2].filter(Boolean).join('-');

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const randomNum = crypto.randomInt(1000, 9999); // 4-digit
    const candidate = base ? `${base}-${randomNum}` : `${randomNum}`;

    const existing = await queryService.findFirst(table, { code: candidate, branchId });
    if (!existing) {
      return candidate;
    }
  }

  throw new Error(
    `Could not generate a unique code for "${table}" after ${maxAttempts} attempts`
  );
}

module.exports = { generateCode };