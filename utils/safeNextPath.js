// The sign-in callback sends people back to the page they started on, taken
// from a ?next= value in the URL. Only same-site paths are allowed, so a
// crafted link can't use the callback to bounce someone to another site.
export default function safeNextPath(next) {
  if (typeof next !== 'string') return '/';
  // Must start with one slash, not "//" or "/\" (both mean another host), and
  // carry no control characters (browsers strip tabs and newlines, which could
  // turn "/\t/evil.com" into "//evil.com").
  if (!/^\/(?![/\\])/.test(next) || /[\u0000-\u001f]/.test(next)) return '/';
  if (next.startsWith('/account/callback')) return '/';
  return next;
}
