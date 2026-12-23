// The My Bar checklist comes from Strapi: Bar Items, each under a Bar Group.
// This turns the flat list of items into the groups the page shows, in the
// groups' sort order and then the items'. An item whose group is missing or
// unpublished is left off.
// Only key and name go to the browser; the match words are build-time only.
const splitBrands = (brands) =>
  String(brands || '')
    .split(',')
    .map((brand) => brand.trim())
    .filter(Boolean);

export default function groupBarItems(barItems) {
  const groups = new Map();
  barItems.forEach((item) => {
    const group = item.barGroup;
    if (!group?.handle) return;
    if (!groups.has(group.handle)) {
      groups.set(group.handle, { id: group.handle, title: group.name, sortOrder: group.sortOrder ?? 0, items: [] });
    }
    groups.get(group.handle).items.push(item);
  });

  return [...groups.values()]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(({ id, title, items }) => ({
      id,
      title,
      items: items
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map(({ key, name, brands }) => ({ key, name, brands: splitBrands(brands) })),
    }));
}
