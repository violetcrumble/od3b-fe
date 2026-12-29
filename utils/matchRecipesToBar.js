import { ALSO_COVERED_BY } from '../data/barIngredientRules.js';
import { hasPhoto } from './recipePhoto.js';

// Each recipe carries `barNeeds` (see utils/recipeBarNeeds.js): a list with one
// entry per alcoholic line, each entry the checklist keys that cover it.
// `barNeeds` is null for recipes that can never match, such as THC recipes.

// The entries of a recipe's needs that nothing in the bar covers yet.
const missing = (recipe, owned) => recipe.barNeeds.filter((keys) => !keys.some((key) => owned.has(key)));

// Recipes this bar can make: every alcoholic ingredient is covered by a ticked bottle.
export default function matchRecipesToBar(ownedKeys, allRecipes) {
  if (ownedKeys.length === 0) return [];
  const owned = new Set(ownedKeys);
  return allRecipes.filter((recipe) => recipe.barNeeds && missing(recipe, owned).length === 0);
}

export const photosFirst = (a, b) => hasPhoto(b) - hasPhoto(a);

export function rankBarMatches(ownedKeys, allRecipes, bar, tickNames) {
  return matchRecipesToBar(ownedKeys, allRecipes)
    .map((recipe) => ({
      recipe,
      needed: (recipe.extras || [])
        .filter((extra) => !extra.key || bar[extra.key] === undefined)
        .map((extra) => (extra.key ? tickNames.get(extra.key) || extra.key : extra.name)),
    }))
    .sort((a, b) => a.needed.length - b.needed.length || photosFirst(a.recipe, b.recipe));
}

// For each bottle not in the bar, the recipes that adding just that one
// bottle would open up. Returns an object of key to recipes.
export function bottleUnlockRecipes(ownedKeys, allRecipes) {
  const owned = new Set(ownedKeys);
  const byKey = {};
  allRecipes.forEach((recipe) => {
    if (!recipe.barNeeds) return;
    const stillNeeded = missing(recipe, owned);
    // One line short: any bottle that covers that line finishes the recipe.
    if (stillNeeded.length !== 1) return;
    const standIns = ALSO_COVERED_BY[stillNeeded[0][0]] || [];
    stillNeeded[0]
      .filter((key) => !standIns.includes(key))
      .forEach((key) => {
        byKey[key] = [...(byKey[key] || []), recipe];
      });
  });
  return byKey;
}

export function pantryShoppingList(ownedKeys, allRecipes, bar) {
  const items = new Map();
  matchRecipesToBar(ownedKeys, allRecipes).forEach((recipe) => {
    const lacking = (recipe.extras || []).filter((extra) => !extra.key || bar[extra.key] === undefined);
    lacking.forEach((extra) => {
      if (!extra.key) return;
      const item = items.get(extra.key) || { key: extra.key, finishes: [], inRecipes: 0 };
      item.inRecipes += 1;
      if (lacking.length === 1) item.finishes.push(recipe);
      items.set(extra.key, item);
    });
  });
  return [...items.values()].sort((a, b) => b.finishes.length - a.finishes.length || b.inRecipes - a.inRecipes);
}
