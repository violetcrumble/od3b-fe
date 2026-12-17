const MARKER = /^[ \t]*\[\[\s*recipes\s+([^\]]+?)\s*\]\][ \t]*$/gim;

function slugsOf(match) {
  return match[1]
    .split(',')
    .map((slug) => slug.trim())
    .filter(Boolean);
}

export function recipeStripSlugs(body) {
  return [...new Set([...(body || '').matchAll(MARKER)].flatMap(slugsOf))];
}

export function splitRecipesBody(text) {
  const parts = [];
  let last = 0;
  for (const match of (text || '').matchAll(MARKER)) {
    parts.push({ type: 'markdown', text: text.slice(last, match.index) });
    parts.push({ type: 'recipes', slugs: slugsOf(match) });
    last = match.index + match[0].length;
  }
  parts.push({ type: 'markdown', text: (text || '').slice(last) });
  return parts.filter((part) => part.type !== 'markdown' || part.text.trim());
}

export function stripRecipesMarkers(body) {
  return (body || '').replace(MARKER, '').replace(/\n{3,}/g, '\n\n');
}
