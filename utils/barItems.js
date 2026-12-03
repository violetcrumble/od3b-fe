// The My Bar checklist comes from the Bar Item type in Strapi. This turns the
// flat list into the groups the page shows.
//
// The group headings live here because a Strapi enumeration can only hold the
// short handles. A new group needs adding in both places.
const GROUP_TITLES = [
  ['spirits', 'Spirits'],
  ['liqueurs', 'Liqueurs, vermouth and wine'],
  ['bitters', 'Bitters'],
  ['syrups', 'Syrups and sweeteners'],
  ['fresh', 'Juice and fresh'],
  ['mixers', 'Mixers'],
];

// Only key and name go to the browser; the match words are build-time only.
export default function groupBarItems(barItems) {
  return GROUP_TITLES.map(([id, title]) => ({
    id,
    title,
    items: barItems
      .filter((item) => item.group === id)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map(({ key, name }) => ({ key, name })),
  })).filter((group) => group.items.length > 0);
}
