const MEASURE_WORDS = new Set([
  'oz',
  'ml',
  'cl',
  'dash',
  'dashes',
  'drop',
  'drops',
  'tsp',
  'tbsp',
  'cup',
  'cups',
  'barspoon',
  'barspoons',
  'for',
  'garnish',
  'optional',
  'i',
  'used',
  'the',
  'a',
  'an',
  'of',
  'or',
  'and',
  'to',
  'if',
  'you',
  'have',
  'them',
]);

export function normalizeSearch(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function ingredientWords(recipe) {
  const lines = recipe?.cocktailIngredients?.ingredients;
  if (!Array.isArray(lines)) return '';
  const seen = new Set();
  normalizeSearch(lines.join(' '))
    .split(' ')
    .forEach((word) => {
      if (!word || /^\d+$/.test(word) || MEASURE_WORDS.has(word)) return;
      seen.add(word);
    });
  return [...seen].join(' ');
}

export function buildSearchText(recipe) {
  const spirits = (recipe?.spirits || []).map((entry) => entry.spirit).join(' ');
  return [normalizeSearch(spirits), ingredientWords(recipe)].filter(Boolean).join(' ');
}

export function addSearchText(recipes, recipesWithIngredients) {
  const bySlug = new Map((recipesWithIngredients || []).map((recipe) => [recipe.recipeUrlSlug, recipe]));
  return recipes.map((recipe) => ({
    ...recipe,
    searchText: buildSearchText(bySlug.get(recipe.recipeUrlSlug) || recipe),
  }));
}

function hasEveryWord(text, words) {
  const padded = ` ${text}`;
  return words.every((word) => padded.includes(` ${word}`));
}

export function searchRecipes(recipes, term) {
  const words = normalizeSearch(term).split(' ').filter(Boolean);
  if (words.length === 0) return recipes;

  const byName = [];
  const byIngredient = [];
  recipes.forEach((recipe) => {
    const title = normalizeSearch(recipe.title);
    if (hasEveryWord(title, words)) byName.push(recipe);
    else if (hasEveryWord(`${title} ${recipe.searchText || ''}`, words)) byIngredient.push(recipe);
  });
  return [...byName, ...byIngredient];
}
