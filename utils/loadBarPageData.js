import { GET_ALL_RECIPE_BAR_SUMMARIES } from '../graphql/queries.js';
import groupBarItems from './barItems';
import loadBarItems from './loadBarItems';
import { recipesWithBarNeeds } from './recipeBarNeeds';
import { strapiQueryCached } from './strapiQuery';

export default async function loadBarPageData() {
  const [{ recipes }, barItems] = await Promise.all([strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES), loadBarItems()]);

  return {
    barItems,
    barGroups: groupBarItems(barItems),
    recipes: recipesWithBarNeeds(recipes, barItems),
  };
}
