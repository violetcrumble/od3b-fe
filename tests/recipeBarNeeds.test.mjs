import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createBarReader } from '../utils/recipeBarNeeds.js';

const barItems = JSON.parse(readFileSync(new URL('./fixtures/bar-items.json', import.meta.url)));
const readRecipe = createBarReader(barItems);
const read = (...ingredients) => readRecipe({ cocktailIngredients: { ingredients } });
const needs = (...ingredients) => read(...ingredients).needs;

const ANY_WHISKEY = [
  'whiskey',
  'bourbon',
  'rye-whiskey',
  'tennessee-whiskey',
  'irish-whiskey',
  'canadian-whisky',
  'japanese-whisky',
];
const ANY_TEQUILA = ['tequila', 'tequila-reposado', 'tequila-anejo', 'tequila-cristalino'];
const ANY_RUM = ['rum', 'rum-aged', 'rum-dark', 'rum-overproof', 'rhum-agricole'];

test('a plain spirit line needs that kind', () => {
  assert.deepEqual(needs('2 oz / 60 ml Gin'), [['gin']]);
  assert.deepEqual(needs('1 oz / 30 ml Campari'), [['campari']]);
  assert.deepEqual(needs('2 oz bourbon over ice'), [['bourbon', 'tennessee-whiskey']]);
});

test('whole words only', () => {
  assert.deepEqual(needs('4 oz ginger beer'), []);
  assert.deepEqual(needs('1 oz RumChata'), [['rumchata']]);
});

test('a family word takes any kind in the family', () => {
  assert.deepEqual(needs('2 oz whiskey'), [ANY_WHISKEY]);
  assert.deepEqual(needs('2 oz tequila'), [ANY_TEQUILA]);
  assert.deepEqual(needs('2 oz rum'), [ANY_RUM]);
});

test('a named style needs that style', () => {
  assert.deepEqual(needs('2 oz blanco tequila'), [['tequila']]);
  assert.deepEqual(needs('2 oz white rum'), [['rum']]);
  assert.deepEqual(needs('2 oz rye whiskey'), [['rye-whiskey']]);
  assert.deepEqual(needs('2 oz Irish whiskey'), [['irish-whiskey']]);
  assert.deepEqual(needs('2 oz aged rum'), [['rum-aged', 'rum-dark']]);
});

test('single malt, peated, and Islay lines need Scotch', () => {
  assert.deepEqual(needs('2 oz Islay single malt whisky'), [['scotch']]);
  assert.deepEqual(needs('2 oz peated whisky'), [['scotch']]);
  assert.deepEqual(needs('2 oz Japanese single malt whisky'), [['japanese-whisky']]);
  assert.deepEqual(needs('2 oz American single malt whiskey'), [ANY_WHISKEY]);
});

test('either side of "or" covers the line', () => {
  assert.deepEqual(needs('1.5 oz Reposado or añejo tequila (I used Espolòn)'), [['tequila-reposado', 'tequila-anejo']]);
});

test('an alcohol-free stand-in after "or" does not drop the bottle', () => {
  assert.deepEqual(needs('2 oz gin or non-alcoholic gin'), [['gin']]);
  assert.deepEqual(needs('2 oz bourbon or zero proof whiskey alternative'), [['bourbon', 'tennessee-whiskey']]);
  assert.deepEqual(needs('2 oz non-alcoholic botanical spirit'), []);
});

test('two bottles on one line are two needs', () => {
  assert.deepEqual(needs('1 oz gin and 1 oz Campari'), [['gin'], ['campari']]);
  assert.deepEqual(needs('Equal parts gin, Campari, and sweet vermouth'), [['gin'], ['campari'], ['sweet-vermouth']]);
  assert.deepEqual(needs('2 oz gin and tonic water'), [['gin']]);
  assert.deepEqual(needs('2 oz Smith & Cross rum'), [['rum-overproof']]);
});

test('a style in brackets narrows the family, a brand note does not', () => {
  assert.deepEqual(needs('1 oz Tequila (añejo or reposado)'), [['tequila-anejo', 'tequila-reposado']]);
  assert.deepEqual(needs('2 oz Tequila (I used Espolòn Reposado)'), [ANY_TEQUILA]);
  assert.deepEqual(needs('2 oz Rum (I used Flor de Caña)'), [ANY_RUM]);
});

test('a rinse for the glass is a bottle, glitter for the glass is not', () => {
  assert.deepEqual(needs('Absinthe rinse for the glass'), [['absinthe']]);
  assert.deepEqual(read('Edible glitter for the glass'), { needs: [], blockers: [], extras: [] });
});

test('St. Germain with a period', () => {
  assert.deepEqual(needs('0.5 oz St. Germain'), [['elderflower-liqueur']]);
});

test('flavored spirits and canned THC drinks block the recipe', () => {
  assert.equal(read('1.5 oz Citron vodka').blockers.length, 1);
  assert.equal(read('2 oz rock and rye').blockers.length, 1);
  assert.equal(read('1 oz gin and 1 oz THC seltzer').blockers.length, 1);
  assert.equal(
    readRecipe({ spirits: [{ spirit: 'thc' }], cocktailIngredients: { ingredients: [] } }).blockers.length,
    1,
  );
});

test('a THC line needs the THC spirit or the THC drink mix kind', () => {
  assert.deepEqual(needs("1.5 oz / 45 ml Willie's Remedy (10mg)"), [['thc-spirit']]);
  assert.deepEqual(needs('1.5 oz / 45 ml Ellora THC-Infused Spirit Alternative (10 mg per pour)'), [['thc-spirit']]);
  assert.deepEqual(needs('2 oz / 60 ml Artet Cannabis Aperitif'), [['thc-spirit']]);
  assert.deepEqual(needs('2 oz / 60 ml citrus THC spirit of your choice (Ellora or Nowadays)'), [['thc-spirit']]);
  assert.deepEqual(needs('1 packet Elevate Fresh Lemon THC drink mixer (5 mg or 10 mg)'), [['thc-drink-mix']]);
  assert.deepEqual(needs('1 PoolSide Mango THC drink mix pouch (0.5 oz / 15 ml, 10 mg THC)'), [['thc-drink-mix']]);
  assert.deepEqual(needs('1 oz gin and 1 oz THC spirit'), [['gin'], ['thc-spirit']]);
  assert.deepEqual(needs('2 oz / 60 ml Artet Cannabis Aperitif', '1 oz / 30 ml Sweet vermouth'), [
    ['thc-spirit'],
    ['sweet-vermouth'],
  ]);
});

test('a THC line blocks the recipe when the THC kinds are not in Strapi yet', () => {
  const withoutThcKinds = createBarReader(barItems.filter((item) => !item.key.startsWith('thc-')));
  const recipe = { spirits: [{ spirit: 'thc' }], cocktailIngredients: { ingredients: ["1.5 oz Willie's Remedy"] } };
  assert.equal(withoutThcKinds(recipe).blockers.length, 1);
});

test('extracts, vinegar, and syrups are never bottles', () => {
  assert.deepEqual(read('1 tsp bourbon vanilla extract'), {
    needs: [],
    blockers: [],
    extras: [{ name: 'bourbon vanilla extract' }],
  });
  assert.deepEqual(read('1 oz white wine vinegar').blockers, []);
  assert.deepEqual(needs('1 oz rum extract'), []);
  assert.deepEqual(needs('0.5 oz faux rum syrup'), []);
});

test('ice is dropped, ice cream is an extra', () => {
  assert.deepEqual(read('Crushed ice'), { needs: [], blockers: [], extras: [] });
  assert.deepEqual(read('2 scoops vanilla ice cream').extras, [{ name: 'vanilla ice cream' }]);
});

test('garnish lines are dropped and extras map to the plain ticks', () => {
  assert.deepEqual(read('Lime wheel, for garnish'), { needs: [], blockers: [], extras: [] });
  assert.deepEqual(read('1 oz / 30 ml Fresh lime juice').extras, [{ key: 'limes' }]);
  assert.deepEqual(read('10 mint leaves, plus a sprig for garnish').extras, [{ key: 'mint' }]);
});

test('bitters only match bitters, and a one-off bitters is never required', () => {
  assert.deepEqual(needs('2 dashes Angostura bitters'), [['angostura-bitters']]);
  assert.deepEqual(needs("2-3 dashes Jack Daniel's Bitters"), []);
});

test('a whole recipe', () => {
  assert.deepEqual(needs('1 oz / 30 ml Gin', '1 oz / 30 ml Campari', '1 oz / 30 ml Sweet vermouth', 'Orange peel'), [
    ['gin'],
    ['campari'],
    ['sweet-vermouth'],
  ]);
});

test('a bare peel, twist, or wheel line is a garnish', () => {
  assert.deepEqual(read('1 oz gin', '1 oz Campari', '1 oz sweet vermouth', 'Orange peel').extras, []);
  assert.deepEqual(read('2 oz rye whiskey', 'Lemon or orange peel').extras, []);
  assert.deepEqual(read('1 oz gin', 'Orange wheels').extras, []);
  assert.deepEqual(read('2 oz gin', '1 oz orange juice').extras, [{ key: 'oranges' }]);
});

test('cristalino covers a plain tequila line and its own name, not a named style', () => {
  assert.deepEqual(needs('2 oz tequila'), [ANY_TEQUILA]);
  assert.deepEqual(needs('2 oz cristalino tequila'), [['tequila-cristalino']]);
  assert.deepEqual(needs('2 oz Don Julio 70 Cristalino'), [['tequila-cristalino']]);
  assert.deepEqual(needs('2 oz añejo tequila'), [['tequila-anejo']]);
  assert.deepEqual(needs('2 oz blanco tequila'), [['tequila']]);
});

test('a flavored gin never stands in for gin', () => {
  assert.deepEqual(needs('2 oz gin'), [['gin']]);
});

test('"or" in brackets adds a choice when it names another kind', () => {
  assert.deepEqual(needs('.25 to .5 oz / 8 to 15 ml Chambord (or crème de cassis)'), [
    ['raspberry-liqueur', 'creme-de-cassis'],
  ]);
  assert.deepEqual(
    needs('1.75 oz / 52 ml Amburana-aged cachaça (or an aged rhum agricole, which is what St. George uses)'),
    [['cachaca', 'rhum-agricole']],
  );
  assert.deepEqual(needs('.5 oz / 15 ml Licor 43 (or vanilla syrup)'), [['licor-43']]);
  assert.deepEqual(read('1 oz / 30 ml Simple syrup (or cucumber mint syrup)').extras, [{ key: 'simple-syrup' }]);
});

test('an optional line is never needed', () => {
  assert.deepEqual(read('.75 oz / 22 ml Ole Smoky Blue Raspberry Moonshine (optional, mostly for color)'), {
    needs: [],
    blockers: [],
    extras: [],
  });
  assert.deepEqual(needs('3 to 4 dashes Elemakule tiki bitters (optional)'), []);
  assert.deepEqual(read('1 Egg white (optional)').extras, []);
});

test('Empress 1908 is gin', () => {
  assert.deepEqual(read('0.75 oz / 22 ml Empress 1908 gin'), { needs: [['gin']], blockers: [], extras: [] });
});

test('a style before "or" borrows the family word after it', () => {
  assert.deepEqual(needs('2 oz / 60 ml Light or gold rum'), [['rum', 'rum-aged', 'rum-dark']]);
  assert.deepEqual(needs('2 oz / 60 ml Blanco or reposado tequila'), [['tequila', 'tequila-reposado']]);
  assert.deepEqual(needs('1 oz sweet or dry vermouth'), [['sweet-vermouth', 'dry-vermouth']]);
  assert.deepEqual(read('1 oz lime or lemon juice').needs, []);
});

test('a brand that names the style beats a shorter word on the line', () => {
  assert.deepEqual(needs('2 oz Jim Beam Rye'), [['rye-whiskey']]);
  assert.deepEqual(needs('2 oz Jim Beam'), [['bourbon', 'tennessee-whiskey']]);
  assert.deepEqual(needs('2 oz St. George Dry Rye gin'), [['gin']]);
  assert.deepEqual(needs('2 oz Rye whiskey (I used Jim Beam Rye)'), [['rye-whiskey']]);
});

test('a comma before the next measure splits two bottles', () => {
  assert.deepEqual(needs('1.5 oz Gin, 1 oz Campari'), [['gin'], ['campari']]);
  assert.deepEqual(needs('2 oz / 60 ml Bourbon, 100 proof or higher (I used Bulleit Barrel Strength)'), [
    ['bourbon', 'tennessee-whiskey'],
  ]);
});

test('soda, bitters, and syrup named after a fruit are not the fruit', () => {
  assert.deepEqual(read('Orange soda, to top').extras, [{ name: 'orange soda' }]);
  assert.deepEqual(read('2 dashes Lemon Bitters or Orange Bitters').extras, [
    { name: 'lemon bitters or orange bitters' },
  ]);
  assert.deepEqual(read('0.5 oz Japanese Yuzu Syrup').extras, [{ name: 'japanese yuzu syrup' }]);
  assert.deepEqual(read('2-3 dashes Chili lime bitters').extras, [{ name: 'chili lime bitters' }]);
  assert.deepEqual(read('1 oz / 30 ml Orange juice').extras, [{ key: 'oranges' }]);
  assert.deepEqual(read('0.5 oz yuzu juice').extras, [{ key: 'yuzu-juice' }]);
});

test('a barspoon of simple syrup is simple syrup', () => {
  assert.deepEqual(read('1 barspoon Simple syrup').extras, [{ key: 'simple-syrup' }]);
  assert.deepEqual(read('0.5 oz blueberry simple syrup').extras, [{ name: 'blueberry simple syrup' }]);
});

test('alcohol with no kind of its own blocks the recipe', () => {
  [
    '1 oz Punt e Mes',
    '1 oz Carpano Antica',
    '1 oz Cocchi Americano',
    '1 oz Lillet Rosé',
    '1 oz Dubonnet',
    '1 oz tawny port',
    '1 oz madeira',
    '1 oz fino sherry',
    '2 oz genever',
    '2 oz armagnac',
    '0.5 oz kirsch',
    '1 oz pear eau de vie',
    '1 oz grappa',
    '1 oz aquavit',
    '1 oz Cappelletti',
    '1 oz Select Aperitivo',
    '0.5 oz B&B',
    '0.25 oz Maraschino',
    '0.25 oz Fernet',
  ].forEach((line) => assert.deepEqual(read(line).blockers, [line], line));
  assert.deepEqual(needs('1 oz Lillet Blanc'), [['lillet-blanc']]);
  assert.deepEqual(read('2 maraschino cherries').blockers, []);
  assert.deepEqual(read('4 oz ginger beer').blockers, []);
});
