// The topics on the Articles page, in the order their sections appear.
// dbValue matches the blog post `topic` field in Strapi; slug is the section's
// anchor on the page (/blog#<slug>). To reorder the page, reorder this list.
export const ARTICLE_TOPICS = [
  { slug: 'cocktail-guides', dbValue: 'cocktail_guides', name: 'Cocktail Guides' },
  { slug: 'buying-guides', dbValue: 'buying_guides', name: 'Buying Guides' },
  { slug: 'thc-drinks', dbValue: 'thc_drinks', name: 'THC Drinks' },
];

// Posts land here when their Strapi topic has no section above: posts with no
// topic at all, and the "behind_the_bar" ones (the brand ambassador and bar
// posts), which used to have a section of their own.
const DEFAULT_TOPIC = 'cocktail_guides';

const TOPIC_VALUES = ARTICLE_TOPICS.map((topic) => topic.dbValue);

export function sectionFor(post) {
  return TOPIC_VALUES.includes(post.topic) ? post.topic : DEFAULT_TOPIC;
}

function newestFirst(a, b) {
  return new Date(b.Date) - new Date(a.Date);
}

// Each topic with its posts, newest first. Topics with no posts are left out.
export function groupPostsByTopic(blogPosts) {
  return ARTICLE_TOPICS.map((topic) => ({
    ...topic,
    posts: blogPosts.filter((post) => sectionFor(post) === topic.dbValue).sort(newestFirst),
  })).filter((topic) => topic.posts.length > 0);
}

// The Start Here picks: posts with a FeaturedOrder number, lowest first.
export function featuredPosts(blogPosts) {
  return blogPosts.filter((post) => post.FeaturedOrder != null).sort((a, b) => a.FeaturedOrder - b.FeaturedOrder);
}

export { newestFirst };
