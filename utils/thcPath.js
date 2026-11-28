// Which URLs count as THC pages. The THC ban bar shows on these, and the quote
// callout draws its THC quotes for them.
//
// Any path under these prefixes counts (that covers the THC hub, guides, legal
// states, discounts and every THC review). Pages outside these prefixes that
// are still about THC, like a THC recipe under /cocktail-recipes, pass thcPage
// to ContentWrapper instead.
const PATH_PREFIXES = ['/thc-drinks'];
// Plus these blog posts by slug. Add a slug here to show the bar on another post.
const BLOG_SLUGS = ['thc-drink-ban-november-2026', 'is-willies-remedy-legal-thc-drinks-explained'];

export default function isThcPath(asPath) {
  const path = asPath.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (PATH_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return true;
  const slug = path.match(/^\/blog\/([^/]+)$/)?.[1];
  return Boolean(slug && BLOG_SLUGS.includes(slug));
}
