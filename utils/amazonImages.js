import { readFileSync, statSync } from 'fs';
import path from 'path';

const FILE = path.join(process.cwd(), '.next', 'cache', 'amazon-products.json');
const MAX_AGE_MS = 13 * 60 * 60 * 1000;
const AMAZON_IMAGE = /media-amazon\.com/;
const PICK_ASIN = /amazon\.com\/(?:[^\s?#]*\/)?(?:dp|gp\/product)\/([A-Za-z0-9]{10})/;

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

function freshItem(asin, items) {
  const item = items[asin?.trim()];
  return item && Date.now() - item.fetchedAt < MAX_AGE_MS ? item : null;
}

function isHidden(node, items) {
  if (process.env.AMAZON_HIDE_UNAVAILABLE !== 'true') return false;
  if (!node || typeof node !== 'object' || !('AmazonASIN' in node)) return false;
  const item = freshItem(node.AmazonASIN, items);
  return Boolean(item?.unavailable && !item.grocery);
}

function walk(node, items) {
  if (Array.isArray(node)) {
    for (let i = node.length - 1; i >= 0; i -= 1) {
      if (isHidden(node[i], items)) node.splice(i, 1);
    }
    node.forEach((child) => walk(child, items));
    return;
  }
  if (!node || typeof node !== 'object') return;
  if ('AmazonASIN' in node) {
    node.AmazonPhotoURL = freshItem(node.AmazonASIN, items)?.url || null;
  }
  if (
    'photoUrl' in node &&
    'link' in node &&
    !node.photo?.url &&
    (!node.photoUrl || AMAZON_IMAGE.test(node.photoUrl))
  ) {
    const asin = node.link?.match(PICK_ASIN)?.[1]?.toUpperCase();
    if (asin || node.photoUrl) node.photoUrl = freshItem(asin, items)?.url || null;
  }
  Object.values(node).forEach((child) => walk(child, items));
}

export function withFreshAmazonData(data) {
  walk(data, freshItems());
  return data;
}
