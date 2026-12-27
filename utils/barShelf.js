import {
  LOW_FILL,
  OTHER_KIND,
  OTHER_LIQUEUR_KEY,
  PLAIN_TICK_GROUPS,
  WHISKEY_FILTER_KEYS,
  kindLabel,
} from '../data/barShelf.js';

export const shortName = (name) => name.replace(/\s*\(.*\)$/, '');

export const looseText = (text) =>
  normalizeText(text)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export const normalizeText = (text) =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘`.]/g, '')
    .toLowerCase();

export const isLow = (bottle) => !bottle.sealed && bottle.fill <= LOW_FILL;

const namedForItsBottle = (kind) => kind.brands.length === 1 && looseText(kind.brands[0]) === looseText(kind.name);
const sharesHeading = (kind) => namedForItsBottle(kind) || kind.key === OTHER_LIQUEUR_KEY;

export const kindHeading = (kind) => kind.heading || { id: kind.key, title: kindLabel(kind) };

export const kindTag = (kind, name) =>
  kind.single && looseText(name) === looseText(kind.name) ? kind.groupTitle : kind.name;

export function splitBarGroups(barGroups) {
  const bottleGroups = barGroups.filter((group) => !PLAIN_TICK_GROUPS.includes(group.id));
  const tickGroups = barGroups.filter((group) => PLAIN_TICK_GROUPS.includes(group.id));
  const kinds = bottleGroups.flatMap((group) =>
    group.items.map((item) => ({
      key: item.key,
      name: shortName(item.name),
      fullName: item.name,
      groupId: group.id,
      groupTitle: group.title,
      brands: item.brands || [],
    })),
  );
  kinds.forEach((kind) => {
    if (!sharesHeading(kind)) return;
    const mixed = kinds.some((other) => other.groupId === kind.groupId && !sharesHeading(other));
    kind.single = namedForItsBottle(kind);
    kind.heading = {
      id: `more:${kind.groupId}`,
      title: mixed ? `Other ${kind.groupTitle.toLowerCase()}` : kind.groupTitle,
    };
  });
  kinds.push(OTHER_KIND);
  return { bottleGroups, tickGroups, kinds, kindByKey: new Map(kinds.map((kind) => [kind.key, kind])) };
}

export function shelfKeys(bottles, kindByKey) {
  const keys = new Set();
  (bottles || []).forEach((bottle) => {
    if (bottle.key === OTHER_KIND.key || !kindByKey.has(bottle.key)) return;
    if (bottle.sealed || bottle.fill > 0) keys.add(bottle.key);
  });
  return [...keys];
}

const isWhiskey = (kind) => WHISKEY_FILTER_KEYS.includes(kind.key);

export function sortWhiskeys(kinds) {
  return [...kinds].sort(
    (a, b) => (a.key === 'whiskey') - (b.key === 'whiskey') || kindLabel(a).localeCompare(kindLabel(b)),
  );
}

export function kindGroups(kinds) {
  const whiskeys = sortWhiskeys(kinds.filter(isWhiskey));
  const groups = [];
  kinds.forEach((kind) => {
    if (isWhiskey(kind)) {
      if (!groups.some((entry) => entry.title === 'Whiskey')) groups.push({ title: 'Whiskey', kinds: whiskeys });
      return;
    }
    const title = whiskeys.length > 0 && kind.groupId === 'spirits' ? 'Other spirits' : kind.groupTitle;
    let group = groups.find((entry) => entry.title === title);
    if (!group) {
      group = { title, kinds: [] };
      groups.push(group);
    }
    group.kinds.push(kind);
  });
  return groups;
}

export function groupProducts(bottles, kinds, kindByKey) {
  const order = new Map(kinds.map((kind, index) => [kind.key, index]));
  const groupOrder = new Map();
  kinds.forEach((kind, index) => {
    if (!groupOrder.has(kind.groupId)) groupOrder.set(kind.groupId, index);
  });
  const rank = (kind) => [groupOrder.get(kind.groupId), kind.heading ? 1 : 0, kind.heading ? 0 : order.get(kind.key)];
  const products = new Map();
  bottles.forEach((bottle) => {
    const kind = kindByKey.get(bottle.key) || OTHER_KIND;
    const id = `${kind.key}|${normalizeText(bottle.name)}`;
    if (!products.has(id)) products.set(id, { id, name: bottle.name, kind, bottles: [] });
    products.get(id).bottles.push(bottle);
  });
  return [...products.values()].sort((a, b) => {
    const [groupA, sharedA, kindA] = rank(a.kind);
    const [groupB, sharedB, kindB] = rank(b.kind);
    return groupA - groupB || sharedA - sharedB || kindA - kindB || a.name.localeCompare(b.name);
  });
}
