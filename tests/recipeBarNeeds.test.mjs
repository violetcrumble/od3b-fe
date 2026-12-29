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
