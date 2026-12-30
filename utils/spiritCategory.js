const SPIRIT_CATEGORIES = {
  tequila: { slug: 'tequila', name: 'Tequila Cocktails', all: 'tequila cocktails' },
  mezcal: { slug: 'mezcal', name: 'Mezcal Cocktails', all: 'mezcal cocktails' },
  whiskey: { slug: 'whiskey', name: 'Whiskey Cocktails', all: 'whiskey cocktails' },
  bourbon: { slug: 'bourbon', name: 'Bourbon Cocktails', all: 'bourbon cocktails' },
  'rye whiskey': { slug: 'rye-whiskey', name: 'Rye Cocktails', all: 'rye cocktails' },
  cognac: { slug: 'cognac', name: 'Cognac Cocktails', all: 'cognac cocktails' },
  rum: { slug: 'rum', name: 'Rum Cocktails', all: 'rum cocktails' },
  cachaça: { slug: 'cachaça', name: 'Cachaça Cocktails', all: 'cachaça cocktails' },
  gin: { slug: 'gin', name: 'Gin Cocktails', all: 'gin cocktails' },
  vodka: { slug: 'vodka', name: 'Vodka Cocktails', all: 'vodka cocktails' },
  'alcohol-free': { slug: 'alcohol-free', name: 'Alcohol-Free Drinks', all: 'alcohol-free drinks' },
  thc: { slug: 'thc', name: 'THC Cocktails', all: 'THC cocktails' },
};

export default function spiritCategory(recipe) {
  const match = (recipe?.spirits || []).map((spirit) => SPIRIT_CATEGORIES[spirit.spirit]).find(Boolean);
  return match ? { ...match, url: `/cocktail-recipes/category/${encodeURIComponent(match.slug)}` } : null;
}
