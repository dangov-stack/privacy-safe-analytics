// redact-url.js: strip secrets from a URL before it goes to analytics, keep attribution.
//
// Keys on the deny-list (case-insensitive) and any value that looks like an email
// are replaced with "(redacted)". Everything else, including utm_*, gclid and
// your own params, is kept exactly as it was. The #fragment is dropped.
//
// Use it as the page_location / page_referrer you send to analytics (for example
// from a Google Tag Manager variable template), or anywhere else you log URLs.

const DEFAULT_DENY = [
  'email', 'e-mail', 'mail', 'token', 'access_token', 'id_token', 'refresh_token',
  'auth', 'code', 'access_code', 'accesscode', 'otp', 'password', 'pwd', 'key',
  'api_key', 'session', 'sid', 'invite', 'invite_code', 'reset', 'signature', 'sig',
];
const EMAIL = /[^\s@\/?&=]+@[^\s@\/?&=]+\.[a-z]{2,}/i;

function redactUrl(href, deny = DEFAULT_DENY) {
  let u;
  try { u = new URL(href); } catch (e) { return href; }
  const denySet = new Set(deny.map((k) => k.toLowerCase()));
  const parts = [];
  for (const [k, v] of u.searchParams) {
    let decoded = v;
    try { decoded = decodeURIComponent(v); } catch (e) { /* keep raw */ }
    const hide = denySet.has(k.toLowerCase()) || EMAIL.test(decoded);
    parts.push(`${encodeURIComponent(k)}=${hide ? '(redacted)' : encodeURIComponent(v)}`);
  }
  return u.origin + u.pathname + (parts.length ? '?' + parts.join('&') : '');
}

if (typeof module !== 'undefined') module.exports = { redactUrl, DEFAULT_DENY };
