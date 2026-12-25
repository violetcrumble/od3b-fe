export const DEFAULT_RECIPE_PHOTO = '/recipe-photo-coming-soon.svg';

export const hasPhoto = (recipe) => Boolean(recipe?.PhotoMain?.[0]?.url);

export const listedRecipes = (recipes) => (recipes || []).filter(hasPhoto);
