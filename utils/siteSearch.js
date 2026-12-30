import PRODUCT_CATEGORIES from './productCategories.js';
import REDIRECTED_BLOG_SLUGS from './redirectedBlogSlugs.js';
import { buildSearchText, normalizeSearch } from './recipeSearch.js';
import { reviewHref } from './reviewSections.js';

export const SEARCH_GROUPS = [
  { type: 'recipe', name: 'Recipes' },
  { type: 'article', name: 'Articles' },
  { type: 'review', name: 'Reviews' },
  { type: 'glossary', name: 'Glossary' },
  { type: 'shop', name: 'Shop' },
];

const entry = (type, title, href, text) => ({ type, title, href, text: normalizeSearch(text) });

function shopCategory(product) {
  return PRODUCT_CATEGORIES.find((category) => category.dbValues.includes(product.ProductCategory));
}

export function buildSiteIndex({ recipes, recipesWithIngredients, posts, reviews, glossaryTerms, products }) {
  const ingredients = new Map((recipesWithIngredients || []).map((recipe) => [recipe.recipeUrlSlug, recipe]));

  return [
    ...(recipes || []).map((recipe) =>
      entry(
        'recipe',
        recipe.title,
        `/cocktail-recipes/${recipe.recipeUrlSlug}`,
        buildSearchText(ingredients.get(recipe.recipeUrlSlug) || recipe),
      ),
    ),
    ...(posts || [])
      .filter((post) => !REDIRECTED_BLOG_SLUGS.has(post.urlSlug))
      .map((post) => entry('article', post.Title, `/blog/${post.urlSlug}`, post.TextPreviewSnippet)),
    ...(reviews || []).map((review) =>
      entry('review', review.title, reviewHref(review), `${review.productName || ''} ${review.previewSnippet || ''}`),
    ),
    ...(glossaryTerms || [])
      .filter((term) => term.glossary?.handle)
      .map((term) =>
        entry('glossary', term.term, `/glossary/${term.glossary.handle}#${term.anchor}`, term.glossary.name),
      ),
    ...(products || [])
      .map((product) => [product, shopCategory(product)])
      .filter(([, category]) => category)
      .map(([product, category]) => ({
        ...entry('shop', product.ProductName, `/home-bar-supplies/${category.slug}`, category.name),
        note: category.name,
      })),
  ];
}

function hasEveryWord(text, words) {
  const padded = ` ${text}`;
  return words.every((word) => padded.includes(` ${word}`));
}

export function searchSite(index, term) {
  const words = normalizeSearch(term).split(' ').filter(Boolean);
  if (words.length === 0) return [];

  return SEARCH_GROUPS.map((group) => {
    const byTitle = [];
    const byText = [];
    index.forEach((item) => {
      if (item.type !== group.type) return;
      const title = normalizeSearch(item.title);
      if (hasEveryWord(title, words)) byTitle.push(item);
      else if (hasEveryWord(`${title} ${item.text}`, words)) byText.push(item);
    });
    return { ...group, results: [...byTitle, ...byText] };
  }).filter((group) => group.results.length > 0);
}
