import {
  ALSO_COVERED_BY,
  ANY_WHISKEY_KEYS,
  BITTERS_GROUP,
  FLAVORED_SPIRIT,
  NAMED_WHISKEY,
  OTHER_ALCOHOL,
  SKIP_LINE,
  SPIRITS_GROUP,
  THC_PRODUCT,
  WHISKEY_KEY,
} from '../data/barIngredientRules.js';

// Lowercase, accents off ("Bénédictine" and "benedictine" are the same word),
// curly apostrophes straightened.
const normalize = (text) => String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[‘’]/g, "'");

const splitWords = (words) =>
  normalize(words || '')
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);

// Whole words only, so "gin" doesn't find "ginger" and "rum" doesn't find "rumchata".
const wholePhrase = (phrase) => new RegExp(`(?<![a-z0-9])${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9])`);

// Builds the reader for a set of Bar Items from Strapi. Each item's matchWords
// are the phrases recipes use for it; excludeWords rule a line out for that
// item ("blood orange" on orange bitters). An item with no matchWords is never
// asked for, which is how syrups, juices and mixers stay unchecked for now.
//
// The reader takes a recipe and returns { needs, blockers }:
// needs     one list of item keys per alcoholic line. Owning any key in a list
//           covers that line ("cachaça or rhum agricole" is one list of two).
// blockers  the lines that keep this recipe from ever matching, kept for the
//           audit. Empty means it can match.
export function createBarReader(barItems) {
  const matchers = barItems.flatMap((item) => {
    const excludes = splitWords(item.excludeWords).map(wholePhrase);
    return splitWords(item.matchWords).map((phrase) => ({
      key: item.key,
      isBitters: item.barGroup?.handle === BITTERS_GROUP,
      isSpirit: item.barGroup?.handle === SPIRITS_GROUP,
      phrase,
      pattern: wholePhrase(phrase),
      excludes,
    }));
  });

  // The item whose longest phrase is in the text: "dry curacao" beats a shorter
  // phrase on another item, "rye whiskey" beats "whiskey". When two are the
  // same length ("bourbon whiskey"), the one named first in the line wins, so
  // the answer never depends on the order the items come back from Strapi.
  function findItem(text, wantBitters) {
    let best = null;
    matchers.forEach((matcher) => {
      if (matcher.isBitters !== wantBitters) return;
      const at = text.search(matcher.pattern);
      if (at === -1 || matcher.excludes.some((exclude) => exclude.test(text))) return;
      const longer = best && matcher.phrase.length > best.phrase.length;
      const sameLengthButEarlier = best && matcher.phrase.length === best.phrase.length && at < best.at;
      if (!best || longer || sameLengthButEarlier) best = { ...matcher, at };
    });
    return best;
  }

  // What one option on an ingredient line asks for:
  // { keys }   checklist bottles, any one of which will do
  // 'free'     something the recipe can be made without (one-off bitters)
  // 'blocked'  alcohol that isn't on the checklist, so nobody can tick it
  // null       not alcohol
  function readOption(text) {
    if (THC_PRODUCT.test(text)) return 'blocked';
    // Bitters only look at bitters items, so "Jack Daniel's bitters" isn't whiskey.
    if (/bitters/.test(text)) {
      const bitters = findItem(text, true);
      return bitters ? { keys: [bitters.key] } : 'free';
    }

    const found = findItem(text, false);
    if (!found) return OTHER_ALCOHOL.test(text) ? 'blocked' : null;
    if (found.isSpirit && FLAVORED_SPIRIT.test(text)) return 'blocked';
    if (found.key === WHISKEY_KEY && !NAMED_WHISKEY.test(text)) return { keys: ANY_WHISKEY_KEYS };
    return { keys: [found.key, ...(ALSO_COVERED_BY[found.key] || [])] };
  }

  return function readRecipe(recipe) {
    const needs = [];
    const blockers = [];
    if (recipe.spirits?.some((entry) => entry.spirit === 'thc')) blockers.push('THC recipe');

    (recipe.cocktailIngredients?.ingredients || []).forEach((line) => {
      const text = normalize(
        String(line)
          .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // markdown links: keep the words
          .replace(/\([^)]*\)/g, ''), // bracketed notes: "(I used Novo Fogo)"
      );
      if (SKIP_LINE.test(text)) return;

      const options = text.split(/\bor\b/).map(readOption);
      if (options.includes('free')) return;
      const keys = [...new Set(options.flatMap((option) => option?.keys || []))];
      // Two rums in a Mai Tai are one bottle to tick, so a repeated need is listed once.
      if (keys.length > 0) {
        if (!needs.some((seen) => seen.join() === keys.join())) needs.push(keys);
      } else if (options.includes('blocked')) blockers.push(line);
    });

    return { needs, blockers };
  };
}

// The recipes as My Bar and the account home ship them: title, slug, photo and
// `barNeeds`, the bottles each one takes. barNeeds is null when the recipe can
// never match (a blocker, or no alcohol to go on). The ingredient text itself
// stays behind, so the page carries a few keys per recipe.
export function recipesWithBarNeeds(recipes, barItems) {
  const readRecipe = createBarReader(barItems);
  return recipes.map((recipe) => {
    const { needs, blockers } = readRecipe(recipe);
    return {
      title: recipe.title,
      recipeUrlSlug: recipe.recipeUrlSlug,
      PhotoMain: recipe.PhotoMain,
      barNeeds: blockers.length === 0 && needs.length > 0 ? needs : null,
    };
  });
}
