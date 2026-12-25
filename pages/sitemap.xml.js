// pages/sitemap.xml.js

import {
  GET_ALL_RECIPE_SLUGS,
  GET_ALL_BLOG_SLUGS,
  GET_ALL_REVIEW_SLUGS,
  GET_GLOSSARY_HANDLES,
} from '../graphql/queries';
import { strapiQuery } from '../utils/strapiQuery';
import PRODUCT_CATEGORIES from '../utils/productCategories';
import THC_STATE_GUIDES from '../data/thcStateGuides';
import THC_STATE_LEGALITY from '../data/thcStateLegality';
import { reviewHref } from '../utils/reviewSections';
import { glossaryPages } from '../utils/glossary';
import REDIRECTED_BLOG_SLUGS from '../utils/redirectedBlogSlugs';
import { listedRecipes } from '../utils/recipePhoto';

const URL = 'https://www.cocktailunderground.com';

const STATIC_PATHS = [
  'cocktail-recipes',
  'cocktail-recipes/category/tequila',
  'cocktail-recipes/category/vodka',
  'cocktail-recipes/category/rum',
  'cocktail-recipes/category/whiskey',
  'cocktail-recipes/category/bourbon',
  'cocktail-recipes/category/rye-whiskey',
  'cocktail-recipes/category/gin',
  'cocktail-recipes/category/mezcal',
  'cocktail-recipes/category/cognac',
  'cocktail-recipes/category/cachaça',
  'cocktail-recipes/category/alcohol-free',
  'cocktail-recipes/category/thc',
  'blog',
  'about',
  'alcohol-alternatives',
  'disclosure',
  'thc-drinks',
  'thc-drinks/recipes',
  'thc-drinks/reviews',
  'thc-drinks/guides',
  'thc-drinks/discounts',
  'reviews',
  'home-bar-supplies',
  'home-bar-supplies/all',
  ...PRODUCT_CATEGORIES.map((category) => `home-bar-supplies/${category.slug}`),
  'friends',
  'newsletter',
  'privacy',
];

const STATE_PAGES = [
  {
    path: 'thc-drinks/legal-states',
    lastModified: THC_STATE_LEGALITY.map((state) => state.lastReviewed)
      .filter(Boolean)
      .sort()
      .pop(),
  },
  ...THC_STATE_GUIDES.map((guide) => ({ path: `thc-drinks/legal-states/${guide.slug}`, lastModified: guide.updated })),
];

function urlEntry(loc, lastmod) {
  return `  <url>\n    <loc>${encodeURI(loc)}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}  </url>`;
}
function generateSiteMap(recipes, blogPosts, reviews, glossaries) {
  const entries = [
    urlEntry(URL),
    ...STATIC_PATHS.map((path) => urlEntry(`${URL}/${path}`)),
    ...STATE_PAGES.map((page) => urlEntry(`${URL}/${page.path}`, page.lastModified)),
    ...recipes.map((recipe) => urlEntry(`${URL}/cocktail-recipes/${recipe.slug}`, recipe.lastModified)),
    ...blogPosts.map((post) => urlEntry(`${URL}/blog/${post.slug}`, post.lastModified)),
    ...reviews.map((review) => urlEntry(`${URL}${reviewHref(review)}`, review.lastModified)),
    ...glossaries.map((glossary) => urlEntry(`${URL}/glossary/${glossary.handle}`, glossary.lastModified)),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;
}

export async function getServerSideProps({ res }) {
  const [recipesData, blogData, reviewsData, glossaryData] = await Promise.all([
    strapiQuery(GET_ALL_RECIPE_SLUGS),
    strapiQuery(GET_ALL_BLOG_SLUGS),
    strapiQuery(GET_ALL_REVIEW_SLUGS),
    strapiQuery(GET_GLOSSARY_HANDLES),
  ]);

  const recipes = listedRecipes(recipesData.recipes).map((recipe) => ({
    slug: recipe.recipeUrlSlug,
    lastModified: (recipe.lastUpdated || recipe.videoUploadDate || recipe.createdAt || '').slice(0, 10),
  }));
  const blogPosts = blogData.blogPosts
    .filter((blogPost) => !REDIRECTED_BLOG_SLUGS.has(blogPost.urlSlug))
    .map((blogPost) => ({
      slug: blogPost.urlSlug,
      lastModified: blogPost.lastUpdated || blogPost.Date,
    }));
  const reviews = reviewsData.reviews.map((review) => ({
    reviewUrlSlug: review.reviewUrlSlug,
    category: review.category,
    lastModified: review.lastUpdated || review.reviewDate,
  }));

  const sitemap = generateSiteMap(recipes, blogPosts, reviews, glossaryPages(glossaryData.glossaryTerms));

  res.setHeader('Content-Type', 'text/xml');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
}

export default function SiteMap() {}
