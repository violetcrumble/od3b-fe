import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bottleUnlockRecipes, pantryShoppingList } from '../utils/matchRecipesToBar.js';

const recipe = (title, barNeeds, extras = []) => ({ title, recipeUrlSlug: title.toLowerCase(), barNeeds, extras });
const tick = (key) => ({ key, name: key });

const recipes = [
  recipe('Mai Tai', [['rum'], ['orange-liqueur']], [tick('limes'), tick('orgeat')]),
  recipe('Daiquiri', [['rum']], [tick('limes'), tick('simple-syrup')]),
  recipe('Mule', [['vodka']], [tick('limes'), tick('ginger-beer')]),
  recipe('Cuba Libre', [['rum']], [tick('limes'), { name: 'cola' }]),
  recipe('THC thing', null, [tick('orgeat')]),
];

test('bottleUnlockRecipes lists the recipes one bottle short', () => {
  const byKey = bottleUnlockRecipes(['rum'], recipes);
  assert.deepEqual(
    byKey['orange-liqueur'].map((r) => r.title),
    ['Mai Tai'],
  );
  assert.deepEqual(
    byKey.vodka.map((r) => r.title),
    ['Mule'],
  );
  assert.equal(byKey.rum, undefined);
});

test('pantryShoppingList ranks by recipes finished, then by recipes it is in', () => {
  const list = pantryShoppingList(['rum', 'orange-liqueur'], recipes, { limes: true });
  assert.deepEqual(
    list.map((item) => [item.key, item.finishes.map((r) => r.title), item.inRecipes]),
    [
      ['orgeat', ['Mai Tai'], 1],
      ['simple-syrup', ['Daiquiri'], 1],
    ],
  );
});

test('pantryShoppingList leaves out what is ticked, untracked extras, and recipes the bottles do not cover', () => {
  const list = pantryShoppingList(['rum'], recipes, {});
  const keys = list.map((item) => item.key);
  assert.deepEqual(keys, ['limes', 'simple-syrup']);
  assert.equal(list[0].inRecipes, 2);
  assert.deepEqual(list[0].finishes, []);
});
