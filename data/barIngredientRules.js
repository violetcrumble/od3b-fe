// The general rules for reading a recipe's ingredient lines into the bottles it
// needs (utils/recipeBarNeeds.js applies them at build time). Which wording
// means which bottle is not here: that's each Bar Item's "match words" in
// Strapi. Everything is matched against the lowercased line with accents and
// bracketed notes removed, so write "jalapeno" and "curacao" here.

// Lines that are never a bottle to own: garnishes, rims, serving notes, syrups
// (some are named after a liquor, like "faux rum syrup") and the alcohol-free
// stand-ins used in zero-proof recipes.
export const SKIP_LINE =
  /garnish|for the rim|for the glass|for serving|cocktail smoker|syrup|cherries|non-alcoholic|zero proof|alternative/;

// THC products. They aren't on the checklist, so a recipe built on one never matches.
export const THC_PRODUCT = /\bthc\b|cannabis|willie's remedy|artet|grind with gratitude|calmezzi|elevate/;

// Two Bar Group handles mean something to the matching, so they must stay as
// they are in Strapi (the groups' names and order are free to change):
// bitters, because bitters lines only ever match bitters items and a one-off
// bitters is never required; spirits, because the flavored-bottle rule below
// applies to those items only.
export const BITTERS_GROUP = 'bitters';
export const SPIRITS_GROUP = 'spirits';

// A whiskey named by kind or brand needs the Whiskey item, unless a more
// specific item (Tennessee, Irish, Canadian, Japanese) claims the line first.
// A line that only says "whiskey" is happy with any of ANY_WHISKEY_KEYS, and a
// line for the item on the left of ALSO_COVERED_BY is also covered by the
// items on the right. These are Bar Item keys, which never change.
export const NAMED_WHISKEY = /jack daniel|tennessee|irish|teeling|scotch|canadian|japanese/;
export const WHISKEY_KEY = 'whiskey';
export const NAMED_WHISKEY_KEYS = [
  [/jack daniel|tennessee/, 'tennessee-whiskey'],
  [/irish|teeling/, 'irish-whiskey'],
  [/canadian/, 'canadian-whisky'],
  [/japanese/, 'japanese-whisky'],
  [/scotch/, 'scotch'],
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
export const ALSO_COVERED_BY = {
  bourbon: ['tennessee-whiskey'],
  'rum-aged': ['rum-dark'],
  'rum-dark': ['rum-aged'],
};

export const NAMED_TEQUILA = /blanco|silver|plata/;
export const TEQUILA_KEY = 'tequila';
export const ANY_TEQUILA_KEYS = ['tequila', 'tequila-reposado', 'tequila-anejo'];
export const NAMED_RUM = /white|light|silver|blanco|unaged|platinum/;
export const RUM_KEY = 'rum';
export const ANY_RUM_KEYS = ['rum', 'rum-aged', 'rum-dark', 'rum-overproof', 'rhum-agricole'];
export const BOTTLE_FAMILIES = [ANY_WHISKEY_KEYS, ANY_TEQUILA_KEYS, ANY_RUM_KEYS];

// A flavored or infused bottle isn't covered by the plain spirit (Jack Daniel's
// Tennessee Honey isn't whiskey for this purpose, citron vodka isn't vodka), and
// none are on the checklist, so a recipe built on one never matches. Only
// applied to bottles in the spirits group.
export const FLAVORED_SPIRIT =
  /honey|apple(?! brandy|jack)|blackberry|pineapple|peach|limon|citron|orange vodka|habanero|jalapeno|coconut|malibu|cinnamon|fireball|peanut butter|skrewball|cherry|caramel|vanilla|maple|tennessee fire|infused|root beer|bam bam|empress|rock and rye|flavou?red|spiced/;

// Wording that means alcohol even when no Bar Item claims it. A recipe with a
// line like this stays out of "Recipes for your bar" until a Bar Item's match
// words cover it, instead of showing to people who can't make it.
export const OTHER_ALCOHOL =
  /liqueur|amaro|amaretto|\bdram\b|vermouth|\bwine\b|schnapps|moonshine|\bspirit\b|chartreuse|curacao|sherry|\bsake\b|pisco|sotol|raicilla|bacanora|clairin|arrack|creme de|pastis|malibu|aperitif|\bscotch\b(?! bonnet)|whisk|\bgin\b|vodka|tequila|mezcal|\brh?um\b|brandy|cognac/;

export const GARNISH_ADD_ON = /,?\s*\bplus\b.*\bgarnish.*$/;
export const GARNISH_LINE = /garnish|for the rim|for the glass|for serving|cocktail smoker|cherries|\bice\b/;

export const EXTRA_WORDS = {
  limes: /\blimes?\b/,
  lemons: /\blemons?\b(?!-lime)/,
  oranges: /\boranges?\b(?! flower| blossom)/,
  'simple-syrup': /simple syrup/,
  'demerara-syrup': /demerara/,
  'agave-nectar': /agave (nectar|syrup)/,
  'honey-syrup': /\bhoney\b/,
  'maple-syrup': /maple syrup/,
  orgeat: /orgeat/,
  grenadine: /grenadine/,
  'vanilla-syrup': /vanilla syrup/,
  'ginger-syrup': /ginger syrup/,
  'cream-of-coconut': /cream of coconut|coco lopez/,
  'sparkling-water': /sparkling (mineral )?water|club soda|soda water|seltzer|topo chico/,
  'ginger-beer': /ginger beer/,
  'lemon-lime-soda': /lemon-lime soda|sprite|7 ?up/,
  lemonade: /lemonade/,
  'pineapple-juice': /pineapple juice/,
  'cranberry-juice': /cranberry juice/,
  'yuzu-juice': /yuzu/,
  mint: /\bmint\b/,
  eggs: /\beggs?\b/,
  'heavy-cream': /heavy (whipping )?cream/,
  espresso: /espresso|\bcoffee\b/,
};
