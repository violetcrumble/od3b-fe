import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import nextEnv from '@next/env';

nextEnv.loadEnvConfig(process.cwd());

const FILE = path.join(process.cwd(), '.next', 'cache', 'amazon-products.json');
const TOKEN_URL = 'https://api.amazon.com/auth/o2/token';
const API_URL = 'https://creatorsapi.amazon/catalog/v1/getItems';
const MARKETPLACE = 'www.amazon.com';
const PARTNER_TAG = process.env.AMAZON_PARTNER_TAG || 'onedrinkthree-20';
const BATCH = 10;
const PAUSE_MS = 1100;
const KEEP_MS = 24 * 60 * 60 * 1000;
const GROCERY = ['syrups', 'garnishes', 'bitters', 'juices', 'teas', 'sober_curious', 'sober-curious'];
const PICK_ASIN = /amazon\.com\/(?:[^\s?#]*\/)?(?:dp|gp\/product)\/([A-Za-z0-9]{10})/;

const log = (message) => console.log(`[amazon-images] ${message}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readExisting() {
  try {
    const { items } = JSON.parse(readFileSync(FILE, 'utf8'));
    const cutoff = Date.now() - KEEP_MS;
    return Object.fromEntries(Object.entries(items || {}).filter(([, item]) => item.fetchedAt > cutoff));
  } catch {
    return {};
  }
}

function isUnavailable(item) {
  const availability = item.offersV2?.listings?.[0]?.availability;
  if (!availability) return false;
  return availability.type === 'OUT_OF_STOCK' || /unavailable|out of stock/i.test(availability.message || '');
}

function save(items) {
  mkdirSync(path.dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify({ savedAt: Date.now(), items }));
}

async function strapiAsins() {
  const res = await fetch(`${process.env.STRAPIBASEURL}/graphql`, {
    method: 'post',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: `{
        products(pagination: { limit: 1000 }) { ProductName AmazonASIN ProductCategory }
        blogPosts(pagination: { limit: 1000 }) { urlSlug roundupPicks(pagination: { limit: 50 }) { name link } }
        reviews(pagination: { limit: 1000 }) { reviewUrlSlug productName buyUrl }
      }`,
    }),
  });
  if (!res.ok) throw new Error(`Strapi answered ${res.status}`);
  const { data } = await res.json();
  const picks = data.blogPosts.flatMap((post) =>
    (post.roundupPicks || []).map((pick) => ({
      name: `${pick.name} (${post.urlSlug})`,
      asin: pick.link?.match(PICK_ASIN)?.[1]?.toUpperCase(),
    })),
  );
  const reviews = data.reviews.map((review) => ({
    name: `${review.productName} (${review.reviewUrlSlug})`,
    asin: review.buyUrl?.match(PICK_ASIN)?.[1]?.toUpperCase(),
  }));
  return {
    products: data.products,
    picks: picks.filter((pick) => pick.asin),
    reviews: reviews.filter((review) => review.asin),
  };
}

async function getToken() {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: process.env.AMAZON_CREATORS_CREDENTIAL_ID,
      client_secret: process.env.AMAZON_CREATORS_CREDENTIAL_SECRET,
      scope: 'creatorsapi::default',
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!body.access_token) throw new Error(`token request answered ${res.status} ${body.error || ''}`.trim());
  return body.access_token;
}

async function getItems(token, asins) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'x-marketplace': MARKETPLACE },
    body: JSON.stringify({
      itemIds: asins,
      itemIdType: 'ASIN',
      marketplace: MARKETPLACE,
      partnerTag: PARTNER_TAG,
      resources: ['images.primary.large', 'images.primary.medium', 'offersV2.listings.availability'],
    }),
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, reason: body.reason || body.type || '', items: body.itemsResult?.items || [] };
}

async function getItemsPatiently(token, asins) {
  let result = await getItems(token, asins);
  if (result.status === 429) {
    await sleep(PAUSE_MS * 3);
    result = await getItems(token, asins);
  }
  return result;
}

async function main() {
  const items = readExisting();
  const kept = Object.keys(items).length;

  if (!process.env.AMAZON_CREATORS_CREDENTIAL_ID || !process.env.AMAZON_CREATORS_CREDENTIAL_SECRET) {
    log(`no credentials set, skipping. ${kept} earlier photos still usable.`);
    return;
  }

  const { products, picks, reviews } = await strapiAsins();
  const productAsins = [...new Set(products.map((product) => product.AmazonASIN?.trim()).filter(Boolean))];
  const groceryAsins = new Set(
    products
      .filter((product) => GROCERY.includes(product.ProductCategory))
      .map((product) => product.AmazonASIN?.trim()),
  );
  const asins = [...new Set([...productAsins, ...[...picks, ...reviews].map((entry) => entry.asin)])];
  const noAsin = products.filter((product) => !product.AmazonASIN?.trim()).map((product) => product.ProductName);
  const token = await getToken();
  const now = Date.now();
  const returned = new Set();
  let stopped = '';

  const record = (list) => {
    list.forEach((item) => {
      const image = item.images?.primary?.large || item.images?.primary?.medium;
      if (!image?.url) return;
      returned.add(item.asin);
      items[item.asin] = {
        url: image.url,
        width: image.width,
        height: image.height,
        fetchedAt: now,
        unavailable: isUnavailable(item),
        noOffer: !item.offersV2?.listings?.length,
        grocery: groceryAsins.has(item.asin),
      };
    });
  };

  for (let start = 0; start < asins.length && !stopped; start += BATCH) {
    const batch = asins.slice(start, start + BATCH);
    if (start > 0) await sleep(PAUSE_MS);
    const result = await getItemsPatiently(token, batch);

    if (result.status === 200) {
      record(result.items);
    } else if (result.status === 401 || result.status === 403 || result.status === 429) {
      stopped = `Amazon answered ${result.status} ${result.reason}`.trim();
    } else {
      for (const asin of batch) {
        await sleep(PAUSE_MS);
        const single = await getItemsPatiently(token, [asin]);
        if (single.status === 200) record(single.items);
      }
    }
  }

  const nameOf = (asin) =>
    products.find((product) => product.AmazonASIN?.trim() === asin)?.ProductName ||
    [...picks, ...reviews].find((entry) => entry.asin === asin)?.name;
  const flagged = (key, list = asins) => list.filter((asin) => returned.has(asin) && items[asin][key]);
  const unavailable = flagged('unavailable', productAsins);
  const tooMany = flagged('unavailable').length > asins.length / 2;
  if (tooMany) flagged('unavailable').forEach((asin) => (items[asin].unavailable = false));

  save(items);

  const missing = asins.filter((asin) => !returned.has(asin));
  const withPhoto = (list) => list.filter((asin) => returned.has(asin)).length;
  log(`${withPhoto(productAsins)} of ${productAsins.length} products have a fresh photo.`);
  if (picks.length) {
    const fresh = picks.filter((pick) => returned.has(pick.asin)).length;
    log(`${fresh} of ${picks.length} roundup picks with an Amazon link have a fresh photo.`);
  }
  if (stopped) log(`stopped early: ${stopped}. ${kept} earlier photos kept where under 24 hours old.`);
  if (missing.length && !stopped) {
    const names = missing.map((asin) => `${asin} (${nameOf(asin)})`);
    log(`no photo from Amazon for: ${names.join(', ')}`);
  }
  const namesOf = (list) => list.map(nameOf).join(', ');
  const outOf = (entries) => entries.filter((entry) => returned.has(entry.asin) && items[entry.asin].unavailable);
  if (tooMany) {
    log(`Amazon called ${flagged('unavailable').length} listings unavailable, which looks wrong. Hiding none.`);
  } else {
    const hiding = process.env.AMAZON_HIDE_UNAVAILABLE === 'true';
    const gear = unavailable.filter((asin) => !groceryAsins.has(asin));
    const grocery = unavailable.filter((asin) => groceryAsins.has(asin));
    if (gear.length)
      log(`gear unavailable on Amazon, ${hiding ? 'hidden' : 'still shown'} (${gear.length}): ${namesOf(gear)}`);
    if (grocery.length) {
      log(
        `food and drink Amazon calls unavailable, may only be regional, always shown (${grocery.length}): ${namesOf(grocery)}`,
      );
    }
    const picksOut = outOf(picks);
    if (picksOut.length) {
      log(`roundup picks unavailable on Amazon (${picksOut.length}): ${picksOut.map((pick) => pick.name).join(', ')}`);
    }
    const reviewsOut = outOf(reviews);
    if (reviewsOut.length) {
      log(
        `review buy buttons unavailable on Amazon (${reviewsOut.length}): ${reviewsOut.map((review) => review.name).join(', ')}`,
      );
    }
  }
  const noOffer = flagged('noOffer');
  if (noOffer.length) log(`no offer listed, still shown (${noOffer.length}): ${noOffer.map(nameOf).join(', ')}`);
  if (noAsin.length) log(`no ASIN in Strapi for: ${noAsin.join(', ')}`);
}

main().catch((err) => {
  log(`failed, building without new photos: ${err.message}`);
});
