const SEEN_KEY = 'cu-bar-badges';

export const BADGES = [
  { id: 'bottles-1', kind: 'bottles', goal: 1, name: 'First Pour', note: 'Your first bottle' },
  { id: 'bottles-5', kind: 'bottles', goal: 5, name: 'Five on the Shelf', note: '5 bottles' },
  { id: 'bottles-10', kind: 'bottles', goal: 10, name: 'Starter Shelf', note: '10 bottles' },
  { id: 'bottles-25', kind: 'bottles', goal: 25, name: 'Home Bar', note: '25 bottles' },
  { id: 'bottles-50', kind: 'bottles', goal: 50, name: 'Back Bar', note: '50 bottles' },
  { id: 'bottles-100', kind: 'bottles', goal: 100, name: 'The Underground', note: '100 bottles' },
  { id: 'recipes-10', kind: 'recipes', goal: 10, name: 'Ten Deep', note: '10 recipes match your bottles' },
  { id: 'recipes-25', kind: 'recipes', goal: 25, name: 'House Menu', note: '25 recipes match' },
  { id: 'recipes-50', kind: 'recipes', goal: 50, name: 'Full Menu', note: '50 recipes match' },
  { id: 'recipes-100', kind: 'recipes', goal: 100, name: 'Century Club', note: '100 recipes match' },
];

export const BADGE_GROUPS = [
  { kind: 'bottles', title: 'Shelf size' },
  { kind: 'recipes', title: 'What you can make' },
];

export function badgeProgress(counts) {
  return BADGES.map((badge) => {
    const have = Math.min(counts[badge.kind] || 0, badge.goal);
    return { ...badge, have, earned: have >= badge.goal };
  });
}

export function readSeenBadges() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SEEN_KEY));
    return Array.isArray(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function saveSeenBadges(ids) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
  } catch {
    return;
  }
}
