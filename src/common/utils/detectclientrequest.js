/**
 * Detect client type from request headers.
 * Used to set req.clientType (e.g. APP | WEB).
 */
function detectClientRequest(req) {
  const source = req.headers['x-client-type'] || req.headers['x-source'] || req.body?.source || '';

  const normalized = String(source).trim().toUpperCase();

  if (normalized === 'APP' || normalized === 'MOBILE') return 'APP';
  if (normalized === 'WEB') return 'WEB';

  // Fallback: User-Agent heuristic
  const ua = String(req.headers['user-agent'] || '').toLowerCase();
  if (
    ua.includes('android') ||
    ua.includes('iphone') ||
    ua.includes('ipad') ||
    ua.includes('mobile')
  ) {
    return 'APP';
  }

  return 'WEB';
}

module.exports = detectClientRequest;
