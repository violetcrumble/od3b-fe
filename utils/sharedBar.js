export const SHARE_HANDLE_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const SHARE_HANDLE_MIN = 3;
export const SHARE_HANDLE_MAX = 30;
export const SHARE_NAME_MAX = 40;
export const SHARE_RESERVED = ['shared', 'admin', 'account', 'api', 'new', 'edit', 'settings', 'help', 'about'];

export const sharePath = (handle) => `/bar/${handle}`;

export const cleanHandle = (text) =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SHARE_HANDLE_MAX)
    .replace(/-+$/, '');

export function handleProblem(handle) {
  if (handle.length < SHARE_HANDLE_MIN) return `Use at least ${SHARE_HANDLE_MIN} letters or numbers.`;
  if (!SHARE_HANDLE_PATTERN.test(handle) || handle.length > SHARE_HANDLE_MAX)
    return 'Use lowercase letters, numbers, and hyphens.';
  if (SHARE_RESERVED.includes(handle)) return "That one's reserved. Try another.";
  return null;
}

export async function fetchSharedBar(handle) {
  if (!SHARE_HANDLE_PATTERN.test(handle) || handle.length > SHARE_HANDLE_MAX) return null;
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/shared_bar`, {
    method: 'POST',
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ p_handle: handle }),
  });
  if (!res.ok) throw new Error(`shared_bar ${res.status}`);
  const data = await res.json();
  if (!data) return null;
  const levels = Boolean(data.levels);
  return {
    name: data.name || '',
    levels,
    bottles: (data.bottles || []).map((bottle, index) => ({
      id: `shared-${index}`,
      key: bottle.key,
      name: bottle.name,
      sealed: levels ? Boolean(bottle.sealed) : false,
      fill: levels ? bottle.fill : 100,
      size: bottle.size,
    })),
    bar: Object.fromEntries((data.ticks || []).map((key) => [key, ''])),
  };
}
