import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addSearchText, buildSearchText, searchRecipes } from '../utils/recipeSearch.js';

const recipes = addSearchText(
  [
    { title: 'Smoked Old Fashioned', recipeUrlSlug: 'smoked-old-fashioned' },
    { title: 'Classic Margarita', recipeUrlSlug: 'classic-margarita' },
    { title: 'Paloma', recipeUrlSlug: 'paloma' },
    { title: 'Drum Circle', recipeUrlSlug: 'drum-circle' },
    { title: 'Aviation', recipeUrlSlug: 'aviation' },
  ],
  [
    {
      recipeUrlSlug: 'smoked-old-fashioned',
      spirits: [{ spirit: 'Bourbon' }],
      cocktailIngredients: {
        ingredients: ['2 oz / 60 ml Bourbon', '0.25 oz / 7 ml Demerara syrup', '2 dashes Angostura bitters'],
      },
    },
    {
      recipeUrlSlug: 'classic-margarita',
      spirits: [{ spirit: 'Tequila' }],
      cocktailIngredients: { ingredients: ['2 oz / 60 ml Tequila blanco', '1 oz / 30 ml Fresh lime juice'] },
    },
    {
      recipeUrlSlug: 'paloma',
      spirits: [{ spirit: 'Tequila' }],
      cocktailIngredients: { ingredients: ['2 oz / 60 ml Tequila', 'Grapefruit soda, to top'] },
    },
    {
      recipeUrlSlug: 'drum-circle',
      spirits: [{ spirit: 'Gin' }],
      cocktailIngredients: { ingredients: ['2 oz / 60 ml Gin', '0.5 oz / 15 ml Crème de violette'] },
    },
    { recipeUrlSlug: 'aviation', spirits: [{ spirit: 'Gin' }], cocktailIngredients: null },
  ],
);

const titles = (term) => searchRecipes(recipes, term).map((recipe) => recipe.title);

test('an empty search returns everything in the original order', () => {
  assert.equal(searchRecipes(recipes, '   ').length, 5);
});

test('a spirit finds every recipe made with it, not only the ones named for it', () => {
  assert.deepEqual(titles('tequila'), ['Classic Margarita', 'Paloma']);
});

test('a hyphen is read as a space', () => {
  assert.deepEqual(titles('old-fashioned'), ['Smoked Old Fashioned']);
  assert.deepEqual(titles('Old Fashioned'), ['Smoked Old Fashioned']);
});

test('accents do not matter', () => {
  assert.deepEqual(titles('creme de violette'), ['Drum Circle']);
});

test('a word matches from its start, so rum does not find drum', () => {
  assert.deepEqual(titles('rum'), []);
  assert.deepEqual(titles('marg'), ['Classic Margarita']);
});

test('name matches come before ingredient matches', () => {
  const list = addSearchText(
    [
      { title: 'Lime Rickey', recipeUrlSlug: 'a', cocktailIngredients: { ingredients: ['Gin'] } },
      { title: 'Gin Fizz', recipeUrlSlug: 'b', cocktailIngredients: { ingredients: ['Gin'] } },
    ],
    [],
  );
  assert.deepEqual(
    searchRecipes(list, 'gin').map((recipe) => recipe.title),
    ['Gin Fizz', 'Lime Rickey'],
  );
});

test('measurements and filler words stay out of the search text', () => {
  const text = buildSearchText({
    spirits: [{ spirit: 'Rye Whiskey' }],
    cocktailIngredients: { ingredients: ['2 oz / 60 ml Rye whiskey (I used Jim Beam Rye)', 'Lime twist, for garnish'] },
  });
  assert.equal(text, 'rye whiskey rye whiskey jim beam lime twist');
});
