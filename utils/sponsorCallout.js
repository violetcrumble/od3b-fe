const OPEN = /^[ \t]*\[\[\s*sponsored\s*\]\][ \t]*$/im;
const CLOSE = /^[ \t]*\[\[\s*\/sponsored\s*\]\][ \t]*$/im;
const MARKERS = /^[ \t]*\[\[\s*\/?sponsored\s*\]\][ \t]*$/gim;

export function splitSponsorBody(text) {
  const body = text || '';
  const open = body.match(OPEN);
  if (!open) return [{ type: 'markdown', text: body }];
  const afterOpen = body.slice(open.index + open[0].length);
  const close = afterOpen.match(CLOSE);
  if (!close) return [{ type: 'markdown', text: body.replace(MARKERS, '') }];
  return [
    { type: 'markdown', text: body.slice(0, open.index) },
    { type: 'sponsored', text: afterOpen.slice(0, close.index).trim() },
    { type: 'markdown', text: afterOpen.slice(close.index + close[0].length).replace(MARKERS, '') },
  ].filter((part) => part.text.trim());
}

export function stripSponsorMarkers(body) {
  return (body || '').replace(MARKERS, '').replace(/\n{3,}/g, '\n\n');
}
