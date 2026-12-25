import { ALSO_COVERED_BY } from '../data/barIngredientRules.js';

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

// For each bottle not in the bar, how many more recipes adding just that one
// bottle would open up. Returns an object of key to count, counts of 1 and up.
export function bottleUnlocks(ownedKeys, allRecipes) {
  const owned = new Set(ownedKeys);
  const counts = {};
  allRecipes.forEach((recipe) => {
    if (!recipe.barNeeds) return;
    const stillNeeded = missing(recipe, owned);
    // One line short: any bottle that covers that line finishes the recipe.
    if (stillNeeded.length !== 1) return;
    const standIns = ALSO_COVERED_BY[stillNeeded[0][0]] || [];
    stillNeeded[0]
      .filter((key) => !standIns.includes(key))
      .forEach((key) => {
        counts[key] = (counts[key] || 0) + 1;
      });
  });
  return counts;
}
