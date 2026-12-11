const MARKER = /^[ \t]*\[\[\s*products\s*\]\][ \t]*$/gim;

export function hasProductsMarker(body) {
  return new RegExp(MARKER.source, 'im').test(body || '');
}

export function splitProductsBody(text) {
  const parts = [];
  let last = 0;
  let placed = false;
  for (const match of (text || '').matchAll(MARKER)) {
    parts.push({ type: 'markdown', text: text.slice(last, match.index) });
    if (!placed) parts.push({ type: 'products' });
    placed = true;
    last = match.index + match[0].length;
  }
  parts.push({ type: 'markdown', text: (text || '').slice(last) });
  return parts.filter((part) => part.type !== 'markdown' || part.text.trim());
}

export function stripProductsMarker(body) {
  return (body || '').replace(MARKER, '').replace(/\n{3,}/g, '\n\n');
}
