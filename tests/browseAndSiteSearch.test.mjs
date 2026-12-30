import test from 'node:test';
import assert from 'node:assert/strict';
import { browseQuery, browseRecipes, readBrowseState } from '../utils/recipeBrowse.js';
import { addSearchText } from '../utils/recipeSearch.js';
import { buildSiteIndex, searchSite } from '../utils/siteSearch.js';

const withLines = (recipeUrlSlug, title, lines, spirit = 'gin') => ({
  recipeUrlSlug,
  title,
  spirits: [{ spirit }],
  cocktailIngredients: { ingredients: lines },
});
const FULL = [
  withLines('negroni', 'Negroni', ['1 oz Gin', '1 oz Campari', '1 oz Sweet vermouth', 'Orange peel, for garnish']),
  withLines(
    'zombie',
    'Zombie',
    ['1 oz Rum', '1 oz Lime', '1 oz Falernum', '1 oz Grenadine', 'Mint, for garnish'],
    'rum',
  ),
  withLines('aviation', 'Aviation', ['2 oz Gin', '0.5 oz Maraschino', '0.5 oz Lemon', '0.25 oz Violette']),
];
const listed = addSearchText(FULL.slice(0, 2), FULL);
const hidden = addSearchText([FULL[2]], FULL);

test('the list keeps its order, and sorts A to Z', () => {
  const state = { term: '', sort: 'new' };
  assert.deepEqual(
    browseRecipes(listed, hidden, state).map((r) => r.recipeUrlSlug),
    ['negroni', 'zombie'],
  );
  assert.deepEqual(
    browseRecipes(listed.toReversed(), hidden, { ...state, sort: 'az' }).map((r) => r.recipeUrlSlug),
    ['negroni', 'zombie'],
  );
});

test('a recipe kept out of listings shows only for a typed search', () => {
  assert.deepEqual(
    browseRecipes(listed, hidden, { term: 'gin', sort: 'az' }).map((r) => r.recipeUrlSlug),
    ['aviation', 'negroni'],
  );
});

test('the address round-trips the list state', () => {
  assert.equal(browseQuery({ term: ' sour ', sort: 'az' }), '?q=sour&sort=az');
  assert.equal(browseQuery({ term: '', sort: 'new' }), '');
  assert.deepEqual(readBrowseState('?q=sour&sort=az'), { term: 'sour', sort: 'az' });
});

test('site search groups results and puts title matches first', () => {
  const index = buildSiteIndex({
    recipes: FULL,
    recipesWithIngredients: FULL,
    posts: [
      { urlSlug: 'negroni-variations', Title: 'Negroni Variations', TextPreviewSnippet: 'Eleven riffs' },
      { urlSlug: 'crescent-9-thc-seltzer', Title: 'Negroni old' },
    ],
    reviews: [{ reviewUrlSlug: 'skull', title: 'Skull Smoker Review', category: 'gear', productName: 'Skull kit' }],
    glossaryTerms: [
      { term: 'Kava', anchor: 'kava', glossary: { handle: 'functional-beverages', name: 'Functional Beverages' } },
    ],
    products: [
      { ProductName: 'Negroni glass', ProductCategory: 'glassware' },
      { ProductName: 'Mystery', ProductCategory: 'nope' },
    ],
  });
  const groups = searchSite(index, 'negroni');
  assert.deepEqual(
    groups.map((group) => [group.type, group.results.length]),
    [
      ['recipe', 1],
      ['article', 1],
      ['shop', 1],
    ],
  );
  assert.equal(groups[2].results[0].href, '/home-bar-supplies/glassware');
  assert.deepEqual(
    searchSite(index, 'campari')[0].results.map((r) => r.href),
    ['/cocktail-recipes/negroni'],
  );
  assert.equal(searchSite(index, 'kava')[0].results[0].href, '/glossary/functional-beverages#kava');
  assert.deepEqual(searchSite(index, '  '), []);
});
