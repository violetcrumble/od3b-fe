import test from 'node:test';
import assert from 'node:assert/strict';
import affiliateLink, { pageRefLink } from '../utils/affiliateLink.js';

test('pageRefLink names the page on Awin and impact links that have no reference', () => {
  const awin = pageRefLink(
    'https://www.awin1.com/cread.php?awinmid=77462&awinaffid=1&ued=https%3A%2F%2Fviski.com%2Fa',
    'body_x',
  );
  assert.equal(new URL(awin).searchParams.get('clickref'), 'body_x');
  assert.equal(new URL(awin).searchParams.get('ued'), 'https://viski.com/a');
  assert.equal(new URL(pageRefLink('https://drinkhiyo.sjv.io/MKOaLN', 'body_x')).searchParams.get('subId1'), 'body_x');
  assert.equal(new URL(pageRefLink('https://sensori.pxf.io/gR0Ne9', 'pick_y')).searchParams.get('subId1'), 'pick_y');
});

test('pageRefLink leaves an existing reference and every other link alone', () => {
  const tagged = 'https://www.awin1.com/cread.php?awinmid=1&clickref=blog_inline_link_mint-julep-cup';
  assert.equal(pageRefLink(tagged, 'body_x'), tagged);
  const impact = 'https://orifuture.sjv.io/c/1/2/3?subId1=smoker-roundup-gift';
  assert.equal(pageRefLink(impact, 'body_x'), impact);
  for (const href of [
    'https://www.amazon.com/dp/B0/?tag=onedrinkthree-20',
    'https://kavahaven.com/cocktailunderground?ref=bonnie',
    '/blog/x',
    '#top',
  ])
    assert.equal(pageRefLink(href, 'body_x'), href);
});

test('affiliateLink adds a sub ID to impact links and keeps clickref for Awin', () => {
  const impact = new URL(
    affiliateLink('https://drinkhiyo.sjv.io/MKOaLN', { medium: 'sidebar', campaign: 'recipe', content: 'hiyo' }),
  );
  assert.equal(impact.searchParams.get('subId1'), 'sidebar_recipe_hiyo');
  assert.equal(impact.searchParams.get('utm_medium'), 'sidebar');
  const awin = new URL(
    affiliateLink('https://www.awin1.com/cread.php?awinmid=1', { medium: 'sidebar', content: 'viski' }),
  );
  assert.equal(awin.searchParams.get('clickref'), 'sidebar_viski');
  assert.equal(awin.searchParams.get('subId1'), null);
});
