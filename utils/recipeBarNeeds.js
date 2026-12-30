import {
  ALSO_COVERED_BY,
  ANY_WHISKEY_KEYS,
  BITTERS_GROUP,
  EQUAL_PARTS,
  EXTRA_WORDS,
  FLAVORED_SPIRIT,
  FOR_THE_GLASS,
  GLASS_RINSE,
  ANY_RUM_KEYS,
  ANY_TEQUILA_KEYS,
  GARNISH_ADD_ON,
  NAMED_RUM,
  NAMED_TEQUILA,
  RUM_KEY,
  TEQUILA_KEY,
  GARNISH_LINE,
  ICE_LINE,
  NAMED_WHISKEY,
  NAMED_WHISKEY_KEYS,
  NEXT_MEASURE,
  OPTIONAL_LINE,
  OTHER_ALCOHOL,
  SKIP_LINE,
  SPIRITS_GROUP,
  THC_CANNED,
  THC_DRINK_MIX,
  THC_DRINK_MIX_KEY,
  THC_PRODUCT,
  THC_SPIRIT_KEY,
  WHISKEY_KEY,
} from '../data/barIngredientRules.js';

// Lowercase, accents off ("Bénédictine" and "benedictine" are the same word),
// curly apostrophes straightened.
const normalize = (text) =>
  String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[‘’]/g, "'")
    .replace(/\bst\.\s*/g, 'st ');

const LEADING_WORD =
  /^([\d.,/½¼¾⅓⅔–-]+|oz|ml|dash|dashes|dropper|droppers|drop|drops|barspoon|barspoons|tsp|tbsp|teaspoon|teaspoons|tablespoon|tablespoons|cup|cups|part|parts|pinch|splash|slice|slices|sprig|sprigs|leaves|scoop|scoops|can|cans|of|off|to|a|an|few|about|top|with|fresh|freshly|squeezed|large|small|whole|the)$/;

const SEVERAL_BOTTLES = new RegExp(`\\band\\b|&|\\+|${NEXT_MEASURE.source}`);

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
  const itemKeys = new Set(barItems.map((item) => item.key));
  const matchers = barItems.flatMap((item) => {
    const excludes = splitWords(item.excludeWords).map(wholePhrase);
    const words = splitWords(item.matchWords);
    const brands = words.length > 0 ? splitWords(item.brands).filter((brand) => brand.length >= 4) : [];
    return [...words, ...brands].map((phrase, index) => ({
      key: item.key,
      fromBrand: index >= words.length,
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
  function findItem(text, wantBitters, wantBrand = false) {
    let best = null;
    matchers.forEach((matcher) => {
      if (matcher.isBitters !== wantBitters || matcher.fromBrand !== wantBrand) return;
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
    if (THC_PRODUCT.test(text)) {
      if (THC_CANNED.test(text)) return 'blocked';
      const thcKey = THC_DRINK_MIX.test(text) ? THC_DRINK_MIX_KEY : THC_SPIRIT_KEY;
      return itemKeys.has(thcKey) ? { keys: [thcKey] } : 'blocked';
    }
    // Bitters only look at bitters items, so "Jack Daniel's bitters" isn't whiskey.
    if (/bitters/.test(text)) {
      const bitters = findItem(text, true) || findItem(text, true, true);
      return bitters ? { keys: [bitters.key] } : 'free';
    }

    const word = findItem(text, false);
    const brand = findItem(text, false, true);
    if (!word && !brand) return OTHER_ALCOHOL.test(text) ? 'blocked' : null;
    if ((word?.isSpirit || brand?.isSpirit) && FLAVORED_SPIRIT.test(text)) return 'blocked';
    const withCovers = (key) => ({ keys: [key, ...(ALSO_COVERED_BY[key] || [])] });
    if (!word) return withCovers(brand.key);
    const brandNamesMore =
      brand && brand.key !== word.key && brand.phrase.length > word.phrase.length && word.pattern.test(brand.phrase);
    if (brandNamesMore) return withCovers(brand.key);

    // A brand settles a line that only names the family ("Appleton Estate rum"
    // is aged rum). A line that names a style keeps it ("Buffalo Trace rye").
    const anyOf = (keys) => (brand && keys.includes(brand.key) ? withCovers(brand.key) : { keys });
    if (word.key === WHISKEY_KEY) {
      const named = NAMED_WHISKEY_KEYS.find(([pattern, key]) => pattern.test(text) && itemKeys.has(key));
      if (named) return withCovers(named[1]);
      if (!NAMED_WHISKEY.test(text)) return anyOf(ANY_WHISKEY_KEYS);
    }
    if (word.key === TEQUILA_KEY && !NAMED_TEQUILA.test(text)) return anyOf(ANY_TEQUILA_KEYS);
    if (word.key === RUM_KEY && !NAMED_RUM.test(text)) return anyOf(ANY_RUM_KEYS);
    return withCovers(word.key);
  }

  const styleKeys = new Map(matchers.filter((matcher) => !matcher.fromBrand).map(({ phrase, key }) => [phrase, key]));

  function narrowByNotes(keys, notes) {
    if (keys.length < 2) return keys;
    const narrowed = notes
      .map((note) => note.split(/\bor\b/).map((style) => styleKeys.get(style.trim())))
      .find((named) => named.every((key) => keys.includes(key)));
    return narrowed ? [...new Set(narrowed)] : keys;
  }

  function readTogether(text) {
    const parts = text.split(EQUAL_PARTS.test(text) ? /,|\band\b|&/ : SEVERAL_BOTTLES);
    if (parts.length < 2) return null;
    const read = parts.map(readOption);
    const keyed = read.filter((option) => option?.keys);
    const distinct = keyed.filter(
      (option, index) => keyed.findIndex((other) => other.keys.join() === option.keys.join()) === index,
    );
    if (distinct.length < 2) return null;
    return read.includes('blocked') ? 'blocked' : distinct.map((option) => option.keys);
  }

  function readShortChoice(choice, familyWord) {
    const words = choice.trim().split(/\s+/).filter(Boolean);
    while (words.length > 0 && LEADING_WORD.test(words[0])) words.shift();
    if (words.length === 0 || words.length > 2) return null;
    const option = readOption(`${words.join(' ')} ${familyWord}`);
    return option?.keys ? option : null;
  }

  function readNoteChoices(notes) {
    return notes
      .map((note) => note.trim())
      .filter((note) => /^or\b/.test(note))
      .map((note) => note.replace(/^or\s+/, '').split(',')[0])
      .filter((choice) => readOption(choice)?.keys);
  }

  const extraKeys = barItems.filter((item) => EXTRA_WORDS[item.key]).map((item) => item.key);

  function readExtra(text) {
    const key = extraKeys.find((candidate) => EXTRA_WORDS[candidate].test(text));
    if (key) return { key };
    const words = text.split(',')[0].split(/\s+/).filter(Boolean);
    while (words.length > 1 && LEADING_WORD.test(words[0])) words.shift();
    const name = words.join(' ');
    return name ? { name } : null;
  }

  return function readRecipe(recipe) {
    const needs = [];
    const blockers = [];
    const extras = [];
    const addExtra = (text) => {
      const extra = readExtra(text);
      if (!extra) return;
      const id = extra.key || extra.name;
      if (!extras.some((seen) => (seen.key || seen.name) === id)) extras.push(extra);
    };
    const taggedThc = recipe.spirits?.some((entry) => entry.spirit === 'thc');
    let thcLines = 0;

    (recipe.cocktailIngredients?.ingredients || []).forEach((line) => {
      const plain = normalize(String(line).replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'));
      if (OPTIONAL_LINE.test(plain)) return;
      const notes = [...plain.matchAll(/\(([^)]*)\)/g)].map((match) => match[1]);
      const unrinsed = plain.replace(/\([^)]*\)/g, '').replace(GARNISH_ADD_ON, '');
      const text = GLASS_RINSE.test(unrinsed) ? unrinsed.replace(FOR_THE_GLASS, '') : unrinsed;
      if (GARNISH_LINE.test(text)) return;
      const addNeed = (keys) => {
        if (!needs.some((seen) => seen.join() === keys.join())) needs.push(keys);
      };

      if (THC_PRODUCT.test(text)) thcLines += 1;

      const written = text.split(/\bor\b/).filter((choice) => THC_PRODUCT.test(choice) || !SKIP_LINE.test(choice));
      if (written.length === 0) return addExtra(text);
      const choices = [...written, ...readNoteChoices(notes)];
      const together = choices.length === 1 ? readTogether(choices[0]) : null;
      if (together === 'blocked') return blockers.push(line);
      if (together) return together.forEach(addNeed);

      const familyWord = written.at(-1).trim().split(/\s+/).at(-1);
      const options = choices.map(
        (choice, index) =>
          readOption(choice) ?? (index < written.length - 1 ? readShortChoice(choice, familyWord) : null),
      );
      if (options.includes('free')) return addExtra(text);
      if (options.every((option) => option === null)) return ICE_LINE.test(text) ? undefined : addExtra(text);
      const keys = narrowByNotes([...new Set(options.flatMap((option) => option?.keys || []))], notes);
      // Two rums in a Mai Tai are one bottle to tick, so a repeated need is listed once.
      if (keys.length > 0) addNeed(keys);
      else if (options.includes('blocked')) blockers.push(line);
    });

    if (taggedThc && thcLines === 0) blockers.push('THC recipe');
    return { needs, blockers, extras };
  };
}

// The recipes as My Bar and the account home ship them: title, slug, photo and
// `barNeeds`, the bottles each one takes. barNeeds is null when the recipe can
// never match (a blocker, or no alcohol to go on). The ingredient text itself
// stays behind, so the page carries a few keys per recipe.
export function recipesWithBarNeeds(recipes, barItems) {
  const readRecipe = createBarReader(barItems);
  return recipes.map((recipe) => {
    const { needs, blockers, extras } = readRecipe(recipe);
    return {
      title: recipe.title,
      recipeUrlSlug: recipe.recipeUrlSlug,
      PhotoMain: recipe.PhotoMain,
      barNeeds: blockers.length === 0 && needs.length > 0 ? needs : null,
      extras,
    };
  });
}
