import stableHash from './stableHash.js';
import REDIRECTED_BLOG_SLUGS from './redirectedBlogSlugs.js';
import { sectionFor, newestFirst } from './articleTopics.js';
import { REVIEW_SECTIONS, reviewHref, reviewsInSection } from './reviewSections.js';

const LIMIT = 3;
const REVIEWS_ON_A_REVIEW = 2;
const NEVER_SUGGESTED = new Set(['brand-ambassador-supply-list']);
const REVIEW_TOPIC = new Map([
  [REVIEW_SECTIONS.thc, 'thc_drinks'],
  [REVIEW_SECTIONS.general, 'buying_guides'],
]);

const postItem = (post) => ({
  href: `/blog/${post.urlSlug}`,
  title: post.Title,
  imageUrl: post.ListingCardImage?.url || null,
  kind: 'Article',
});

const reviewItem = (review) => ({
  href: reviewHref(review),
  title: review.title,
  imageUrl: review.listingCardImage?.url || null,
  kind: 'Review',
});

function rotate(list, seed, limit) {
  if (list.length <= limit) return list;
  const offset = stableHash(seed) % list.length;
  return Array.from({ length: limit }, (_, index) => list[(offset + index) % list.length]);
}

function postsInTopic(posts, topic, exceptSlug) {
  return posts
    .filter((post) => post.urlSlug !== exceptSlug && !REDIRECTED_BLOG_SLUGS.has(post.urlSlug))
    .filter((post) => !NEVER_SUGGESTED.has(post.urlSlug))
    .filter((post) => sectionFor(post) === topic)
    .sort(newestFirst);
}

export function keepGoingForPost(post, allPosts) {
  return rotate(postsInTopic(allPosts, sectionFor(post), post.urlSlug), post.urlSlug, LIMIT).map(postItem);
}

export function keepGoingForReview(review, section, allReviews, allPosts) {
  const others = reviewsInSection(allReviews, section).filter((other) => other.reviewUrlSlug !== review.reviewUrlSlug);
  const reviews = rotate(others, review.reviewUrlSlug, REVIEWS_ON_A_REVIEW).map(reviewItem);
  const posts = rotate(postsInTopic(allPosts, REVIEW_TOPIC.get(section)), review.reviewUrlSlug, LIMIT - reviews.length);
  return [...reviews, ...posts.map(postItem)];
}
