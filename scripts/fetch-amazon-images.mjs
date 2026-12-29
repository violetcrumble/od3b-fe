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

function save(items) {
  mkdirSync(path.dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify({ savedAt: Date.now(), items }));
}

async function strapiAsins() {
  const res = await fetch(`${process.env.STRAPIBASEURL}/graphql`, {
    method: 'post',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: '{ products(pagination: { limit: 1000 }) { ProductName AmazonASIN } }' }),
  });
  if (!res.ok) throw new Error(`Strapi answered ${res.status}`);
  const { data } = await res.json();
  return data.products;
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
      resources: ['images.primary.large', 'images.primary.medium'],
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

  const products = await strapiAsins();
  const asins = [...new Set(products.map((product) => product.AmazonASIN?.trim()).filter(Boolean))];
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
      items[item.asin] = { url: image.url, width: image.width, height: image.height, fetchedAt: now };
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

  save(items);

  const missing = asins.filter((asin) => !returned.has(asin));
  log(`${returned.size} of ${asins.length} products have a fresh photo.`);
  if (stopped) log(`stopped early: ${stopped}. ${kept} earlier photos kept where under 24 hours old.`);
  if (missing.length && !stopped) {
    const names = missing.map(
      (asin) => `${asin} (${products.find((product) => product.AmazonASIN?.trim() === asin)?.ProductName})`,
    );
    log(`no photo from Amazon for: ${names.join(', ')}`);
  }
  if (noAsin.length) log(`no ASIN in Strapi for: ${noAsin.join(', ')}`);
}

main().catch((err) => {
  log(`failed, building without new photos: ${err.message}`);
});
