export const PLAIN_TICK_GROUPS = ['syrups', 'fresh', 'mixers'];

export const OTHER_KIND = { key: 'other', name: 'Other', groupId: 'other', groupTitle: 'Other', brands: [] };

export const WHISKEY_FILTER_KEYS = [
  'bourbon',
  'tennessee-whiskey',
  'rye-whiskey',
  'flavored-whiskey',
  'scotch',
  'irish-whiskey',
  'canadian-whisky',
  'japanese-whisky',
  'whiskey',
];

export const OTHER_LIQUEUR_KEY = 'other-liqueur';

export const STARTER_KEYS = [
  'gin',
  'vodka',
  'bourbon',
  'tequila',
  'rum',
  'orange-liqueur',
  'sweet-vermouth',
  'campari',
];

export const BOTTLE_SIZES = [50, 200, 375, 750, 1000, 1750];
export const DEFAULT_SIZE = 750;
export const sizeLabel = (ml) => (ml >= 1000 ? `${ml / 1000} L` : `${ml} ml`);
export const LOCATION_MAX = 40;
const KIND_LABELS = { whiskey: 'Other whiskey' };
export const kindLabel = (kind) => KIND_LABELS[kind.key] || kind.name;

export const hasSizes = (kind) => kind?.groupId !== 'bitters';

export const LOW_FILL = 25;

const SHAPES = {
  whiskey: {
    d: 'M24 14 H36 V46 Q36 56 46 62 Q52 66 52 76 V150 Q52 156 46 156 H14 Q8 156 8 150 V76 Q8 66 14 62 Q24 56 24 46 Z',
    full: 40,
    neck: [24, 12, 14],
    label: [88, 40, 44],
  },
  tall: {
    d: 'M25 8 H35 V36 Q35 44 42 50 Q48 54 48 62 V150 Q48 156 42 156 H18 Q12 156 12 150 V62 Q12 54 18 50 Q25 44 25 36 Z',
    full: 30,
    neck: [25, 10, 8],
    label: [80, 32, 50],
  },
  squat: {
    d: 'M23 40 H37 V66 Q37 74 46 80 Q54 85 54 94 V150 Q54 156 48 156 H12 Q6 156 6 150 V94 Q6 85 14 80 Q23 74 23 66 Z',
    full: 60,
    neck: [23, 14, 40],
    label: [104, 44, 38],
  },
  liqueur: {
    d: 'M26 10 H34 V50 Q34 70 44 84 Q50 92 50 104 V150 Q50 156 44 156 H16 Q10 156 10 150 V104 Q10 92 16 84 Q26 70 26 50 Z',
    full: 40,
    neck: [26, 8, 10],
    label: [108, 36, 38],
  },
  bitters: {
    d: 'M25 78 H35 V96 Q35 102 40 105 Q44 108 44 114 V151 Q44 156 39 156 H21 Q16 156 16 151 V114 Q16 108 20 105 Q25 102 25 96 Z',
    full: 92,
    neck: [25, 10, 78],
    label: [116, 26, 32],
  },
  jar: {
    d: 'M16 70 H44 V80 Q50 84 50 92 V150 Q50 156 44 156 H16 Q10 156 10 150 V92 Q10 84 16 80 Z',
    full: 80,
    neck: [16, 28, 70],
    label: [100, 36, 40],
  },
};

const SHAPE_BY_KEY = {
  whiskey: 'whiskey',
  bourbon: 'whiskey',
  'rye-whiskey': 'whiskey',
  scotch: 'whiskey',
  'tennessee-whiskey': 'whiskey',
  'irish-whiskey': 'whiskey',
  'canadian-whisky': 'whiskey',
  'japanese-whisky': 'whiskey',
  cognac: 'whiskey',
  gin: 'tall',
  'flavored-gin': 'tall',
  vodka: 'tall',
  tequila: 'squat',
  'tequila-reposado': 'squat',
  'tequila-anejo': 'squat',
  'tequila-cristalino': 'squat',
  mezcal: 'squat',
  rum: 'squat',
  'rum-aged': 'squat',
  'rum-dark': 'squat',
  'rum-overproof': 'squat',
  'rhum-agricole': 'squat',
  'flavored-rum': 'squat',
  'flavored-vodka': 'tall',
  'flavored-tequila': 'squat',
  cachaca: 'squat',
  moonshine: 'jar',
  other: 'whiskey',
};

const SHAPE_BY_GROUP = {
  spirits: 'whiskey',
  liqueurs: 'liqueur',
  aperitifs: 'liqueur',
  'vermouth-wine': 'tall',
  bitters: 'bitters',
  'alcohol-free': 'tall',
};

const LIQUID_BY_KEY = {
  whiskey: '#b5651d',
  bourbon: '#b86a1e',
  'rye-whiskey': '#a85a1a',
  scotch: '#c98a2b',
  'tennessee-whiskey': '#b0601c',
  'irish-whiskey': '#d09a3a',
  'canadian-whisky': '#c07a24',
  'japanese-whisky': '#d4a246',
  cognac: '#9c4a1a',
  gin: '#cfe8ee',
  'flavored-gin': '#f0c9d4',
  vodka: '#dbeef2',
  tequila: '#eef0e2',
  'tequila-reposado': '#e2c26a',
  'tequila-anejo': '#c98a2b',
  'tequila-cristalino': '#f3f5ec',
  mezcal: '#e6dcb4',
  rum: '#eef0e6',
  'rum-aged': '#b0661f',
  'rum-dark': '#4a2415',
  'rum-overproof': '#8a4b1f',
  'rhum-agricole': '#e9e6c4',
  'flavored-rum': '#c98a3a',
  'flavored-vodka': '#f2e9a8',
  'flavored-tequila': '#e8d9a0',
  cachaca: '#e4e2b8',
  moonshine: '#eef3f0',
  'orange-liqueur': '#f2a03d',
  'dry-curacao': '#e08a2c',
  'blue-curacao': '#2a7fd6',
  campari: '#d0202e',
  aperol: '#f26a1b',
  'sarti-rosa': '#f0607a',
  amaro: '#4a2415',
  'amaro-nonino': '#a5521c',
  'luxardo-bitter-bianco': '#efe9c9',
  'coffee-liqueur': '#2b1a10',
  'elderflower-liqueur': '#efe6a8',
  'passion-fruit-liqueur': '#f0a51e',
  'licor-43': '#e0a526',
  'yellow-chartreuse': '#d9c730',
  'cherry-heering': '#6b1420',
  midori: '#58c73a',
  absinthe: '#a9c94a',
  'maraschino-liqueur': '#eef0e6',
  benedictine: '#b8791f',
  rumchata: '#efe6d2',
  falernum: '#e9dfa6',
  'allspice-dram': '#5a2c14',
  'ancho-reyes': '#8a3a16',
  'peach-liqueur': '#f2b05a',
  'mango-liqueur': '#f2a81e',
  'pineapple-liqueur': '#ecc93a',
  'aloe-liqueur': '#e3ecd0',
  'apple-liqueur': '#8fd43a',
  'spiced-pear-liqueur': '#d9b45a',
  'yuzu-curacao': '#ecd24a',
  'sweet-vermouth': '#7a2230',
  'dry-vermouth': '#e9e2b0',
  'sparkling-wine': '#efe2a0',
  'lillet-blanc': '#ecd98a',
  'angostura-bitters': '#6b2416',
  'orange-bitters': '#c7701f',
  'peychauds-bitters': '#c0262e',
  'tiki-bitters': '#5a2a16',
  other: '#c98a3a',
};

const LIQUID_BY_GROUP = {
  spirits: '#b5651d',
  liqueurs: '#c98a3a',
  aperitifs: '#d0202e',
  'vermouth-wine': '#e9e2b0',
  bitters: '#6b2416',
  'alcohol-free': '#8fbf9a',
};

export function bottleShape(kind) {
  return SHAPES[SHAPE_BY_KEY[kind.key] || SHAPE_BY_GROUP[kind.groupId] || 'liqueur'];
}

export function bottleLiquid(kind) {
  return LIQUID_BY_KEY[kind.key] || LIQUID_BY_GROUP[kind.groupId] || '#c98a3a';
}
