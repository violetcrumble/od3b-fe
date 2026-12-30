// The general rules for reading a recipe's ingredient lines into the bottles it
// needs (utils/recipeBarNeeds.js applies them at build time). Which wording
// means which bottle is not here: that's each Bar Item's "match words" in
// Strapi, plus its brand suggestions. Everything is matched against the
// lowercased line with accents and bracketed notes removed, so write
// "jalapeno" and "curacao" here. The quoted keys are Bar Item keys, which never
// change.

// Lines that are never a bottle to own: syrups (some are named after a liquor,
// like "faux rum syrup") and the alcohol-free stand-ins used in zero-proof
// recipes. They can still show on a recipe card under "Also needs". Garnish
// lines are caught earlier by GARNISH_LINE, below.
export const SKIP_LINE =
  /garnish|for the rim|for the glass|for serving|cocktail smoker|syrup|cherries|non-alcoholic|zero proof|alternative|extract|vinegar/;

// THC products. A line naming one needs the THC drink mix kind when it reads
// like a packet or pouch (THC_DRINK_MIX), and the THC spirit kind otherwise.
// A canned drink (THC_CANNED) still blocks the recipe: the THC drink kind for
// cans and seltzers only files a bottle on the shelf.
export const THC_PRODUCT = /\bthc\b|cannabis|willie's remedy|artet|grind with gratitude|calmezzi|elevate/;
export const THC_DRINK_MIX = /drink mix|mixer|packet|pouch|stick pack|elevate|poolside/;
export const THC_CANNED = /seltzer|\bsoda\b|sparkling|\bcans?\b|\bbeer\b/;
export const THC_SPIRIT_KEY = 'thc-spirit';
export const THC_DRINK_MIX_KEY = 'thc-drink-mix';
export const THC_KEYS = ['thc-drink', THC_SPIRIT_KEY, THC_DRINK_MIX_KEY];

// Two Bar Group handles mean something to the matching, so they must stay as
// they are in Strapi (the groups' names and order are free to change):
// bitters, because bitters lines only ever match bitters items and a one-off
// bitters is never required; spirits, because the flavored-bottle rule below
// applies to those items only.
export const BITTERS_GROUP = 'bitters';
export const SPIRITS_GROUP = 'spirits';

// Whiskey. A line that only says "whiskey" is happy with any of
// ANY_WHISKEY_KEYS. A line that names a country or style goes to that kind
// through NAMED_WHISKEY_KEYS ("Irish whiskey" needs the Irish kind). A line
// NAMED_WHISKEY recognizes that has no kind of its own in Strapi stays on the
// plain Whiskey item and doesn't open up to the whole family.
const SCOTCH_STYLE = /scotch|(?<!american )single malt|peated|islay|speyside|highland/;
export const NAMED_WHISKEY = new RegExp(`jack daniel|tennessee|irish|teeling|canadian|japanese|${SCOTCH_STYLE.source}`);
export const WHISKEY_KEY = 'whiskey';
export const NAMED_WHISKEY_KEYS = [
  [/jack daniel|tennessee/, 'tennessee-whiskey'],
  [/irish|teeling/, 'irish-whiskey'],
  [/canadian/, 'canadian-whisky'],
  [/japanese/, 'japanese-whisky'],
  [SCOTCH_STYLE, 'scotch'],
];
export const ANY_WHISKEY_KEYS = [
  'whiskey',
  'bourbon',
  'rye-whiskey',
  'tennessee-whiskey',
  'irish-whiskey',
  'canadian-whisky',
  'japanese-whisky',
];
// Stand-ins. A line for the kind on the left is also covered by the kinds on
// the right: a Tennessee whiskey makes a bourbon recipe, and aged and dark rum
// cover each other. It runs one way unless both directions are listed.
export const ALSO_COVERED_BY = {
  bourbon: ['tennessee-whiskey'],
  'rum-aged': ['rum-dark'],
  'rum-dark': ['rum-aged'],
};

// Tequila and rum follow the whiskey pattern. A line that only says "tequila"
// or "rum" takes any kind in its family. The plain keys ('tequila', 'rum') are
// the blanco and white kinds, so a line with one of the NAMED words below
// needs that kind and nothing else. Reposado, anejo, aged, dark, overproof, and
// agricole lines reach their own kinds through match words in Strapi.
export const NAMED_TEQUILA = /blanco|silver|plata/;
export const TEQUILA_KEY = 'tequila';
export const ANY_TEQUILA_KEYS = ['tequila', 'tequila-reposado', 'tequila-anejo', 'tequila-cristalino'];
export const NAMED_RUM = /white|light|silver|blanco|unaged|platinum/;
export const RUM_KEY = 'rum';
export const ANY_RUM_KEYS = ['rum', 'rum-aged', 'rum-dark', 'rum-overproof', 'rhum-agricole'];

// The families above, for "One bottle away": it suggests one kind per family
// so seven whiskeys don't fill the list.
export const BOTTLE_FAMILIES = [ANY_WHISKEY_KEYS, ANY_TEQUILA_KEYS, ANY_RUM_KEYS];

// A flavored or infused bottle isn't covered by the plain spirit (Jack Daniel's
// Tennessee Honey isn't whiskey for this purpose, citron vodka isn't vodka), so
// a recipe built on one never matches. The flavored kinds only file a bottle
// on the shelf. Only applied to bottles in the spirits group.
export const FLAVORED_SPIRIT =
  /honey|\bapples?\b(?! brandy)|blackberry|pineapple|peach|limon|citron|orange vodka|habanero|jalapeno|coconut|malibu|cinnamon|fireball|peanut butter|skrewball|cherry|caramel|vanilla|maple|tennessee fire|infused|root beer|bam bam|rock and rye|flavou?red|spiced/;

// Wording that means alcohol even when no Bar Item claims it. A recipe with a
// line like this stays out of "Recipes for your bar" until a Bar Item's match
// words cover it, instead of showing to people who can't make it.
export const OTHER_ALCOHOL =
  /liqueur|amaro|amaretto|\bdram\b|vermouth|\bwine\b|schnapps|moonshine|\bspirit\b|chartreuse|curacao|sherry|\bsake\b|pisco|sotol|raicilla|bacanora|clairin|arrack|creme de|pastis|malibu|aperitif|\bscotch\b(?! bonnet)|whisk|\bgin\b|vodka|tequila|mezcal|\brh?um\b|brandy|cognac|\bport\b|madeira|marsala|genever|armagnac|calvados|kirsch|eau de vie|grappa|aquavit|akvavit|fernet|maraschino(?! cherr)|lillet|punt e mes|carpano|cocchi|dubonnet|bonal|byrrh|aperitivo|cappelletti|b&b|soju|shochu|baijiu|ouzo|sambuca/;

// Garnish, rim, and serving lines are dropped completely: they're never a
// bottle and never an "Also needs". GARNISH_ADD_ON trims a garnish note off the
// end of a real ingredient first ("10 mint leaves, plus a sprig for garnish"),
// so that line still counts as mint. An ICE_LINE is dropped the same way, but
// only when nothing on it is alcohol ("2 oz bourbon over ice" is still bourbon).
export const GARNISH_ADD_ON = /,?\s*\bplus\b.*\bgarnish.*$/;
export const GARNISH_LINE =
  /garnish|for the rim|for the glass|for serving|cocktail smoker|cherries|\b(?:peels?|twists?|wheels?)\b/;
export const ICE_LINE = /\bice\b(?! cream)/;
export const GLASS_RINSE = /\b(rinse|wash)\b/;
export const FOR_THE_GLASS = /,?\s*for the glass/;
export const EQUAL_PARTS = /equal parts/;
export const OPTIONAL_LINE = /\boptional\b/;
export const NEXT_MEASURE = /,\s*(?=[\d.½¼¾⅓⅔]+\s*(?:oz|ml|parts?|dash|dashes|barspoons?)\b)/;
const NOT_THE_FRUIT = '(?! bitters| soda| syrup| liqueur)';

// Wording for the plain ticks under "Also on hand". A non-alcohol line that
// matches one shows on recipe cards as that item until it's ticked. Anything
// that matches none keeps its own words.
export const EXTRA_WORDS = {
  limes: new RegExp(`(?<!lemon[- ])\\blimes?\\b${NOT_THE_FRUIT}`),
  lemons: new RegExp(`\\blemons?\\b(?![- ]lime)${NOT_THE_FRUIT}`),
  oranges: new RegExp(`\\boranges?\\b(?! flower| blossom)${NOT_THE_FRUIT}`),
  'simple-syrup':
    /(?<![a-z] )simple syrup|\b(?:rich|of|or|oz|ml|tsp|tbsp|cups?|parts?|barspoons?|teaspoons?|tablespoons?|dash|dashes|splash) simple syrup/,
  'demerara-syrup': /demerara/,
  'agave-nectar': /agave (nectar|syrup)/,
  'honey-syrup': /(?<!hot |spicy )\bhoney\b(?! ginger)/,
  'maple-syrup': /maple syrup/,
  orgeat: /orgeat/,
  grenadine: /grenadine/,
  'vanilla-syrup': /vanilla syrup/,
  'ginger-syrup': /(?<!honey )ginger syrup/,
  'cream-of-coconut': /cream of coconut|coco lopez/,
  'sparkling-water': /sparkling (mineral )?water|club soda|soda water|seltzer|topo chico/,
  'ginger-beer': /ginger beer/,
  'lemon-lime-soda': /lemon-lime soda|sprite|7 ?up/,
  lemonade: /lemonade/,
  'pineapple-juice': /pineapple juice/,
  'cranberry-juice': /cranberry juice/,
  'yuzu-juice': new RegExp(`yuzu${NOT_THE_FRUIT}`),
  mint: new RegExp(`\\bmint\\b${NOT_THE_FRUIT}`),
  eggs: /\beggs?\b/,
  'heavy-cream': /heavy (whipping )?cream/,
  espresso: /espresso|\bcoffee\b/,
};
