import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDE_TAG, guideAmazonLink, retagAmazonLink } from '../utils/amazonTag.js';

const link = 'https://www.amazon.com/dp/B0DJ2SB4W9/?tag=onedrinkthree-20';

test('a full Amazon link takes the tag it is given', () => {
  assert.equal(retagAmazonLink(link, 'one-page-20'), 'https://www.amazon.com/dp/B0DJ2SB4W9/?tag=one-page-20');
  assert.equal(guideAmazonLink(link), `https://www.amazon.com/dp/B0DJ2SB4W9/?tag=${GUIDE_TAG}`);
});

test('no tag, a short link, another site, or another tag leaves the link alone', () => {
  assert.equal(retagAmazonLink(link, undefined), link);
  assert.equal(retagAmazonLink('https://amzn.to/abc', 'one-page-20'), 'https://amzn.to/abc');
  assert.equal(
    retagAmazonLink('https://example.com/?tag=onedrinkthree-20', 'one-page-20'),
    'https://example.com/?tag=onedrinkthree-20',
  );
  const yt = 'https://www.amazon.com/dp/B0DJ2SB4W9/?tag=cocktailunderground-yt-20';
  assert.equal(retagAmazonLink(yt, 'one-page-20'), yt);
});
