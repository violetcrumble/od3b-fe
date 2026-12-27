import { looseText } from './barShelf.js';

const FILLER = new Set(['the', 'whiskey', 'whisky', 'liqueur']);
const MIN_LENGTH = 4;

const numbers = (text) => text.replace(/[^0-9]+/g, ' ').trim();

const core = (text, kind) => {
  const kindWords = new Set(looseText(kind.name).split(' '));
  return text
    .split(' ')
    .filter((word) => !FILLER.has(word) && !kindWords.has(word))
    .join(' ');
};

function distance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    if (Math.min(...next) > limit) return limit + 1;
    row = next;
  }
  return row[b.length];
}

const SMALL_WORDS = new Set(['a', 'and', 'da', 'de', 'del', 'des', 'di', 'du', 'la', 'le', 'of', 'the', 'y']);
const capitalize = (part) => part.charAt(0).toLocaleUpperCase() + part.slice(1);

export function tidyName(name) {
  const tidy = String(name).trim().replace(/\s+/g, ' ');
  if (tidy !== tidy.toLocaleLowerCase()) return tidy;
  return tidy
    .split(' ')
    .map((word, index) => (index > 0 && SMALL_WORDS.has(word) ? word : word.split('-').map(capitalize).join('-')))
    .join(' ');
}

export const knownBrands = (kinds) => kinds.flatMap((kind) => kind.brands.map((name) => ({ name, kind })));

export function matchKnownName(typed, known) {
  const wanted = looseText(typed);
  if (!wanted) return null;
  const exact = known.find((entry) => looseText(entry.name) === wanted);
  if (exact) return { name: exact.name, kind: exact.kind, exact: true };
  if (wanted.length < MIN_LENGTH) return null;

  const limit = wanted.length >= 9 ? 2 : wanted.length >= 5 ? 1 : 0;
  let best = [];
  let bestOff = limit + 1;
  known.forEach((entry) => {
    const name = looseText(entry.name);
    if (numbers(name) !== numbers(wanted)) return;
    const wantedCore = core(wanted, entry.kind);
    const sameCore = wantedCore !== '' && wantedCore === core(name, entry.kind);
    const off = sameCore ? 0 : distance(name, wanted, limit);
    if (off > limit || off > bestOff) return;
    if (off < bestOff) best = [];
    bestOff = off;
    if (!best.some((seen) => looseText(seen.name) === name)) best.push(entry);
  });
  if (best.length !== 1) return null;
  return { name: best[0].name, kind: best[0].kind, exact: false };
}
