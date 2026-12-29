import { readFileSync, statSync } from 'fs';
import path from 'path';

const FILE = path.join(process.cwd(), '.next', 'cache', 'amazon-products.json');
const MAX_AGE_MS = 13 * 60 * 60 * 1000;
const AMAZON_IMAGE = /media-amazon\.com/;

let loaded = { mtimeMs: 0, items: {} };

function freshItems() {
  try {
    const { mtimeMs } = statSync(FILE);
    if (mtimeMs !== loaded.mtimeMs) {
      loaded = { mtimeMs, items: JSON.parse(readFileSync(FILE, 'utf8')).items || {} };
    }
  } catch {
    loaded = { mtimeMs: 0, items: {} };
  }
  return loaded.items;
}

function photoFor(asin, items) {
  const item = items[asin?.trim()];
  return item && Date.now() - item.fetchedAt < MAX_AGE_MS ? item.url : null;
}

function walk(node, items) {
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, items));
    return;
  }
  if (!node || typeof node !== 'object') return;
  if ('AmazonPhotoURL' in node && (!node.AmazonPhotoURL || AMAZON_IMAGE.test(node.AmazonPhotoURL))) {
    node.AmazonPhotoURL = photoFor(node.AmazonASIN, items);
  }
  Object.values(node).forEach((child) => walk(child, items));
}

export function withFreshAmazonPhotos(data) {
  walk(data, freshItems());
  return data;
}
