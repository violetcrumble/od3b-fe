import test from 'node:test';
import assert from 'node:assert/strict';
import { keepGoingForPost, keepGoingForReview } from '../utils/keepGoing.js';
import { REVIEW_SECTIONS } from '../utils/reviewSections.js';
import spiritCategory from '../utils/spiritCategory.js';

const post = (urlSlug, topic, Date = '2026-01-01') => ({ urlSlug, Title: urlSlug, topic, Date });
const POSTS = [
  post('a', 'buying_guides', '2026-05-01'),
  post('b', 'buying_guides', '2026-04-01'),
  post('c', 'cocktail_guides'),
  post('d', null),
  post('e', 'behind_the_bar'),
  post('f', 'cocktail_guides'),
  post('crescent-9-thc-seltzer', 'cocktail_guides'),
  post('t', 'thc_drinks'),
];
const REVIEWS = [
  { reviewUrlSlug: 'gear-1', title: 'Gear 1', category: 'gear' },
  { reviewUrlSlug: 'gear-2', title: 'Gear 2', category: 'gear' },
  { reviewUrlSlug: 'thc-1', title: 'THC 1', category: 'thc_drinks' },
];

test('a post offers other posts from its own section, never itself or a redirected slug', () => {
  const hrefs = keepGoingForPost(POSTS[2], POSTS).map((item) => item.href);
  assert.equal(hrefs.length, 3);
  assert.deepEqual([...hrefs].sort(), ['/blog/d', '/blog/e', '/blog/f']);
});

test('a section with few posts offers what it has', () => {
  assert.deepEqual(
    keepGoingForPost(POSTS[0], POSTS).map((item) => item.href),
    ['/blog/b'],
  );
});

test('the same post always gets the same picks', () => {
  assert.deepEqual(keepGoingForPost(POSTS[3], POSTS), keepGoingForPost(POSTS[3], POSTS));
});

test('a gear review offers the other gear review, then buying guides', () => {
  const items = keepGoingForReview(REVIEWS[0], REVIEW_SECTIONS.general, REVIEWS, POSTS);
  assert.deepEqual(
    items.map((item) => item.href),
    ['/reviews/gear-2', '/blog/a', '/blog/b'],
  );
  assert.deepEqual(
    items.map((item) => item.kind),
    ['Review', 'Article', 'Article'],
  );
});

test('a THC review stays in the THC section', () => {
  const items = keepGoingForReview(REVIEWS[2], REVIEW_SECTIONS.thc, REVIEWS, POSTS);
  assert.deepEqual(
    items.map((item) => item.href),
    ['/blog/t'],
  );
});

test('a recipe points at its first spirit page', () => {
  assert.equal(
    spiritCategory({ spirits: [{ spirit: 'aperol' }, { spirit: 'rye whiskey' }] }).url,
    '/cocktail-recipes/category/rye-whiskey',
  );
  assert.equal(spiritCategory({ spirits: [{ spirit: 'cachaça' }] }).url, '/cocktail-recipes/category/cacha%C3%A7a');
  assert.equal(spiritCategory({ spirits: [{ spirit: 'Licor 43' }] }), null);
  assert.equal(spiritCategory({ spirits: [] }), null);
});

test('the brand ambassador supply list is never offered', () => {
  const posts = [...POSTS, post('brand-ambassador-supply-list', 'cocktail_guides')];
  for (const current of posts) {
    const hrefs = keepGoingForPost(current, posts).map((item) => item.href);
    assert.ok(!hrefs.includes('/blog/brand-ambassador-supply-list'));
  }
  const onReview = keepGoingForReview(REVIEWS[0], REVIEW_SECTIONS.general, REVIEWS, [
    ...posts,
    post('brand-ambassador-supply-list', 'buying_guides'),
  ]).map((item) => item.href);
  assert.ok(!onReview.includes('/blog/brand-ambassador-supply-list'));
});
