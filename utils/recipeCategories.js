const RECIPE_CATEGORIES = [
  { slug: '', name: 'All cocktails' },
  { slug: 'alcohol-free', name: 'Alcohol-free' },
  { slug: 'mezcal', name: 'Mezcal' },
  { slug: 'tequila', name: 'Tequila' },
  { slug: 'whiskey', name: 'Whiskey' },
  { slug: 'bourbon', name: 'Bourbon' },
  { slug: 'rye-whiskey', name: 'Rye' },
  { slug: 'cognac', name: 'Cognac' },
  { slug: 'rum', name: 'Rum' },
  { slug: 'cachaça', name: 'Cachaça' },
  { slug: 'gin', name: 'Gin' },
  { slug: 'vodka', name: 'Vodka' },
  { slug: 'thc', name: 'THC drinks' },
];

export function recipeCategoryPath(slug) {
  return slug ? `/cocktail-recipes/category/${encodeURIComponent(slug)}` : '/cocktail-recipes';
}

export default RECIPE_CATEGORIES;
