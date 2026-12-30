import test from 'node:test';
import assert from 'node:assert/strict';
import { hubForRecipe, hubsByRecipe, recipeSlugsInPost } from '../utils/recipeHubs.js';

const post = (urlSlug, Title, topic, BlogPostBody) => ({ urlSlug, Title, topic, BlogPostBody });
const POSTS = [
  post(
    'margarita-recipes',
    'Margarita Recipes: 20 to Try',
    'cocktail_guides',
    '[x](/cocktail-recipes/margarita) [y](/cocktail-recipes/black-margarita)\n[[recipes sarti-margarita, margarita]]',
  ),
  post('christmas-cocktails', 'Christmas Cocktails', 'cocktail_guides', '[y](/cocktail-recipes/black-margarita)'),
  post(
    'willies-remedy-drink-recipes',
    "Willie's Remedy Drink Recipes",
    'thc_drinks',
    '[x](/cocktail-recipes/margarita) [z](/cocktail-recipes/thc-ranch-water)',
  ),
  post('best-bars', 'Best Bars', 'behind_the_bar', '[x](/cocktail-recipes/margarita)'),
  post('crescent-9-thc-seltzer', 'Old', 'thc_drinks', '[z](/cocktail-recipes/thc-ranch-water)'),
];
const index = hubsByRecipe(POSTS);
const recipe = (recipeUrlSlug, title, spirit = 'tequila') => ({ recipeUrlSlug, title, spirits: [{ spirit }] });

test('links and recipe strips both count, once each, and category links do not', () => {
  assert.deepEqual(recipeSlugsInPost(POSTS[0]), ['margarita', 'black-margarita', 'sarti-margarita']);
  assert.deepEqual(recipeSlugsInPost(post('a', 'A', null, '[g](/cocktail-recipes/category/gin)')), []);
});

test('a recipe gets the hub that links to it, and a THC post is never offered on a non-THC recipe', () => {
  assert.equal(hubForRecipe(recipe('margarita', 'Margarita'), index).href, '/blog/margarita-recipes');
});

test('the hub whose name matches the drink beats a more specific one', () => {
  assert.equal(hubForRecipe(recipe('black-margarita', 'Black Margarita'), index).href, '/blog/margarita-recipes');
});

test('a THC recipe can get a THC post, but never a redirected one', () => {
  assert.equal(
    hubForRecipe(recipe('thc-ranch-water', 'THC Ranch Water', 'thc'), index).href,
    '/blog/willies-remedy-drink-recipes',
  );
});

test('a recipe no post links to gets nothing', () => {
  assert.equal(hubForRecipe(recipe('daiquiri', 'Daiquiri', 'rum'), index), null);
});
