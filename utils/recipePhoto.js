export const DEFAULT_RECIPE_PHOTO = '/recipe-photo-coming-soon.svg';

export const hasPhoto = (recipe) => Boolean(recipe?.PhotoMain?.[0]?.url);

export const listedRecipes = (recipes) => (recipes || []).filter(hasPhoto);

const recipeDate = (recipe) => Date.parse(recipe.videoUploadDate || recipe.createdAt) || 0;

export const newestRecipesFirst = (recipes) => [...recipes].sort((a, b) => recipeDate(b) - recipeDate(a));
