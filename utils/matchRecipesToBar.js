import { ALL_BAR_ITEMS, SPIRIT_ALSO_COUNTS_AS } from '../data/barItems';

// The Strapi spirit values a bar covers, from the item keys that are ticked.
export function spiritsInBar(ownedKeys) {
  const spirits = new Set();
  ALL_BAR_ITEMS.forEach((item) => {
    if (!item.spirit || !ownedKeys.includes(item.key)) return;
    spirits.add(item.spirit);
    (SPIRIT_ALSO_COUNTS_AS[item.spirit] || []).forEach((also) => spirits.add(also));
  });
  return spirits;
}

// Recipes whose every spirit tag is covered by the bar. Recipes with no spirit
// tag are left out (nothing to match on), and THC recipes never match because
// THC isn't on the checklist. This is spirit-level only: it doesn't know about
// liqueurs, juices or syrups yet.
export default function matchRecipesToBar(ownedKeys, allRecipes) {
  const spirits = spiritsInBar(ownedKeys);
  if (spirits.size === 0) return [];
  return allRecipes.filter(
    (recipe) => recipe.spirits.length > 0 && recipe.spirits.every((spirit) => spirits.has(spirit.spirit)),
  );
}
