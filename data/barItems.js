// The My Bar checklist. Edit freely: add, remove, reorder or relabel items.
//
// Two rules:
// 1. Never change a `key` once the site is live. It's what gets saved against
//    a person's account, so a changed key makes that item vanish from every bar
//    that had it. Change the `label` instead.
// 2. `spirit` must match a spirit value in Strapi exactly (the same strings the
//    recipe category pages use). It's what "Recipes for your bar" matches on.
//    Items without it are saved but don't affect matching yet. That's phase 2,
//    when recipes get tagged ingredient by ingredient.
//
// Drafted 2026-12-01 from the spirit tags and the most used ingredients across
// the 137 published recipes. THC spirits are left out on purpose.

export const BAR_GROUPS = [
  {
    id: 'spirits',
    title: 'Spirits',
    items: [
      { key: 'whiskey', label: 'Whiskey (Tennessee, Irish, blended)', spirit: 'whiskey' },
      { key: 'bourbon', label: 'Bourbon', spirit: 'bourbon' },
      { key: 'rye-whiskey', label: 'Rye whiskey', spirit: 'rye whiskey' },
      { key: 'gin', label: 'Gin', spirit: 'gin' },
      { key: 'vodka', label: 'Vodka', spirit: 'vodka' },
      { key: 'tequila', label: 'Tequila', spirit: 'tequila' },
      { key: 'mezcal', label: 'Mezcal', spirit: 'mezcal' },
      { key: 'rum', label: 'Rum', spirit: 'rum' },
      { key: 'cachaca', label: 'Cachaça', spirit: 'cachaça' },
      { key: 'cognac', label: 'Cognac or brandy', spirit: 'cognac' },
    ],
  },
  {
    id: 'liqueurs',
    title: 'Liqueurs, vermouth and wine',
    items: [
      { key: 'orange-liqueur', label: 'Orange liqueur (Cointreau, triple sec)' },
      { key: 'dry-curacao', label: 'Dry curaçao' },
      { key: 'blue-curacao', label: 'Blue curaçao' },
      { key: 'campari', label: 'Campari' },
      { key: 'aperol', label: 'Aperol', spirit: 'aperol' },
      { key: 'luxardo-bitter-bianco', label: 'Luxardo Bitter Bianco' },
      { key: 'sweet-vermouth', label: 'Sweet vermouth' },
      { key: 'dry-vermouth', label: 'Dry vermouth' },
      { key: 'coffee-liqueur', label: 'Coffee liqueur' },
      { key: 'elderflower-liqueur', label: 'Elderflower liqueur' },
      { key: 'passion-fruit-liqueur', label: 'Passion fruit liqueur' },
      { key: 'licor-43', label: 'Licor 43', spirit: 'Licor 43' },
      { key: 'yellow-chartreuse', label: 'Yellow Chartreuse' },
      { key: 'cherry-heering', label: 'Cherry Heering' },
      { key: 'midori', label: 'Midori' },
      { key: 'absinthe', label: 'Absinthe' },
      { key: 'sparkling-wine', label: 'Sparkling wine' },
    ],
  },
  {
    id: 'bitters',
    title: 'Bitters',
    items: [
      { key: 'angostura-bitters', label: 'Angostura bitters' },
      { key: 'orange-bitters', label: 'Orange bitters' },
      { key: 'peychauds-bitters', label: "Peychaud's bitters" },
      { key: 'tiki-bitters', label: 'Tiki bitters' },
    ],
  },
  {
    id: 'syrups',
    title: 'Syrups and sweeteners',
    items: [
      { key: 'simple-syrup', label: 'Simple syrup' },
      { key: 'demerara-syrup', label: 'Demerara syrup' },
      { key: 'agave-nectar', label: 'Agave nectar' },
      { key: 'honey-syrup', label: 'Honey or honey syrup' },
      { key: 'maple-syrup', label: 'Maple syrup' },
      { key: 'orgeat', label: 'Orgeat' },
      { key: 'grenadine', label: 'Grenadine' },
      { key: 'vanilla-syrup', label: 'Vanilla syrup' },
      { key: 'ginger-syrup', label: 'Ginger syrup' },
      { key: 'cream-of-coconut', label: 'Cream of coconut' },
    ],
  },
  {
    id: 'fresh',
    title: 'Juice and fresh',
    items: [
      { key: 'limes', label: 'Limes' },
      { key: 'lemons', label: 'Lemons' },
      { key: 'oranges', label: 'Oranges' },
      { key: 'pineapple-juice', label: 'Pineapple juice' },
      { key: 'cranberry-juice', label: 'Cranberry juice' },
      { key: 'yuzu-juice', label: 'Yuzu juice' },
      { key: 'mint', label: 'Fresh mint' },
      { key: 'eggs', label: 'Eggs (for egg white)' },
      { key: 'heavy-cream', label: 'Heavy cream' },
      { key: 'espresso', label: 'Espresso or strong coffee' },
    ],
  },
  {
    id: 'mixers',
    title: 'Mixers',
    items: [
      { key: 'sparkling-water', label: 'Sparkling mineral water (Topo Chico)' },
      { key: 'ginger-beer', label: 'Ginger beer' },
      { key: 'lemon-lime-soda', label: 'Lemon-lime soda (Sprite)' },
      { key: 'lemonade', label: 'Lemonade' },
    ],
  },
];

// Recipes are tagged "whiskey" as the broad family, and bourbon and rye
// recipes usually carry "whiskey" as well. So owning either one counts as
// having whiskey, otherwise ticking only Bourbon would match almost nothing.
export const SPIRIT_ALSO_COUNTS_AS = {
  bourbon: ['whiskey'],
  'rye whiskey': ['whiskey'],
};

export const ALL_BAR_ITEMS = BAR_GROUPS.flatMap((group) => group.items);
