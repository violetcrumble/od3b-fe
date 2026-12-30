// recipebody is markdown prose; schema.org wants plain text, one HowToStep per sentence.

export function stripMarkdown(text) {
  return (text || '')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^\s{0,3}(#{1,6}\s+|[-*+]\s+|\d+[.)]\s+)/gm, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

// No lookbehind: the regex literal has to parse on old Safari too.
const PROTECT = /(\d)\.(\d)|\b(oz|ml|approx|etc|vs|min|sec|tsp|tbsp|no|st|mt|ft|dr|mr|mrs|ms|jr|sr)\.(?=\s)/gi;
const MARK = '\u0000';

function splitSentences(paragraph) {
  const guarded = paragraph.replace(PROTECT, (m, d1, d2, abbr) => (abbr ? `${abbr}${MARK}` : `${d1}${MARK}${d2}`));
  return (guarded.match(/[^.!?]+(?:[.!?]+|$)/g) || [])
    .map((s) => s.replace(new RegExp(MARK, 'g'), '.').trim())
    .filter(Boolean);
}

const NOTE_PARAGRAPH = /^\s*(\*\*|__)[^*_\n]+?([:?]\1|\1:)/;

function withoutTrailingNotes(recipebody) {
  const paragraphs = (recipebody || '').split(/\n+/).filter((paragraph) => paragraph.trim());
  let end = paragraphs.length;
  while (end > 0 && NOTE_PARAGRAPH.test(paragraphs[end - 1])) end -= 1;
  return (end > 0 ? paragraphs.slice(0, end) : paragraphs).join('\n');
}

export function getRecipeSteps(recipebody) {
  return stripMarkdown(withoutTrailingNotes(recipebody))
    .split(/\n+/)
    .flatMap(splitSentences)
    .map((text) => ({ '@type': 'HowToStep', text }));
}

export function splitRecipeBody(recipebody) {
  const blocks = (recipebody || '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const firstNote = blocks.findIndex((block) => NOTE_PARAGRAPH.test(block));
  const plain = (block) => !/^(#{1,6}\s|[-*+]\s|\d+[.)]\s|!\[|>|\|)/.test(block);
  const steps = firstNote === -1 ? blocks : blocks.slice(0, firstNote);
  const tips = firstNote === -1 ? [] : blocks.slice(firstNote);
  return { steps, tips, numbered: steps.length > 1 && steps.every(plain) };
}
