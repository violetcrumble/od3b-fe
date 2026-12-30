import REDIRECTED_BLOG_SLUGS from './redirectedBlogSlugs.js';
import { recipeStripSlugs } from './recipeStrip.js';

const RECIPE_LINK = /\/cocktail-recipes\/([a-z0-9-]+)/g;
const SKIPPED_TOPICS = new Set(['behind_the_bar']);
const THC_TOPIC = 'thc_drinks';
const FILLER_WORDS = new Set([
  'the',
  'and',
  'with',
  'for',
  'recipe',
  'recipes',
  'cocktail',
  'cocktails',
  'drink',
  'drinks',
]);

const words = (text) =>
  (text || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !FILLER_WORDS.has(word));

export function recipeSlugsInPost(post) {
  const body = post.BlogPostBody || '';
  const linked = [...body.matchAll(RECIPE_LINK)].map((match) => match[1]).filter((slug) => slug !== 'category');
  return [...new Set([...linked, ...recipeStripSlugs(body)])];
}

export function hubsByRecipe(posts) {
  const index = new Map();
  for (const post of posts || []) {
    if (REDIRECTED_BLOG_SLUGS.has(post.urlSlug) || SKIPPED_TOPICS.has(post.topic)) continue;
    const slugs = recipeSlugsInPost(post);
    const hub = {
      urlSlug: post.urlSlug,
      title: post.Title,
      snippet: post.TextPreviewSnippet || null,
      imageUrl: post.ListingCardImage?.url || null,
      topic: post.topic || null,
      recipeCount: slugs.length,
    };
    for (const slug of slugs) index.set(slug, [...(index.get(slug) || []), hub]);
  }
  return index;
}

export function hubForRecipe(recipe, index) {
  const isThc = (recipe.spirits || []).some((spirit) => spirit.spirit === 'thc');
  const hubs = (index.get(recipe.recipeUrlSlug) || []).filter((hub) => isThc || hub.topic !== THC_TOPIC);
  if (!hubs.length) return null;

  const recipeWords = new Set(words(recipe.title));
  const shared = (hub) => words(`${hub.title} ${hub.urlSlug}`).filter((word) => recipeWords.has(word)).length;
  const [best] = [...hubs].sort(
    (a, b) => shared(b) - shared(a) || a.recipeCount - b.recipeCount || a.urlSlug.localeCompare(b.urlSlug),
  );
  return { href: `/blog/${best.urlSlug}`, title: best.title, snippet: best.snippet, imageUrl: best.imageUrl };
}
