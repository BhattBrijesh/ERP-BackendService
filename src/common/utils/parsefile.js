const { parse } = require('csv-parse/sync');
const XLSX = require('xlsx');
const ApiError = require('@/common/utils/apierror');

function parseFile(file) {
  const ext = file.originalname.split('.').pop().toLowerCase();

  if (ext === 'csv') {
    return parse(file.buffer, { columns: true, skip_empty_lines: true, trim: true });
  }
  if (ext === 'xlsx' || ext === 'xls') {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    return XLSX.utils.sheet_to_json(sheet, { defval: '' });
  }
  throw ApiError.badRequest('UNSUPPORTED_FILE_TYPE', 'File must be .csv, .xlsx, or .xls');
}
function parseIdList(raw) {
  return String(raw)
    .replace(/^\[|\]$/g, '')   
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0);
}

module.exports = { parseFile,parseIdList };