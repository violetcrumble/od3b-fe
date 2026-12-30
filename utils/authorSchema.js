import SITE_URL from './siteUrl';

// One Person record for Bonnie, shared by every author field in the JSON-LD, so
// search and AI engines can tie recipes, posts and reviews to the About page and
// the channel. Other authors (guest posts) just get their name.
export const BONNIE = {
  '@type': 'Person',
  '@id': `${SITE_URL}/about#bonnie`,
  name: 'Bonnie Mellott',
  url: `${SITE_URL}/about`,
  sameAs: [
    'https://www.youtube.com/@CocktailUnderground',
    'https://www.instagram.com/cocktail_underground/',
    'https://www.tiktok.com/@cocktailunderground',
    'https://www.facebook.com/cocktailunderground/',
    'https://www.pinterest.com/cocktailunderground',
  ],
};

export default function authorSchema(name) {
  if (!name || name === BONNIE.name) return BONNIE;
  return { '@type': 'Person', name };
}
