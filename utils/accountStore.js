import { useSyncExternalStore } from 'react';
import trackEvent from './analytics';

// Who's signed in, kept outside React as a small external store and read with
// useSyncExternalStore (same idea as BanCountdownBar). Every page is prebuilt,
// so the server snapshot is always "unknown" and the real answer arrives right
// after hydration, with no mismatch.
//
// The Supabase library is only downloaded when it's needed: a saved session
// exists in this browser, the visitor asks to sign in, or they land on the
// sign-in callback page.

const STORAGE_KEY = 'cu-auth';

// Without the env vars the account UI doesn't render at all, so the site still
// builds and deploys before Supabase is set up.
export const accountsEnabled = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

// status: 'unknown' (server and first paint), 'loading' (saved session found,
// checking it), 'signedIn', 'signedOut'.
// favorites: null until loaded for the signed-in person, then an array of
// recipe slugs, newest first.
// bar: null until loaded, then an object with a key for each ticked item.
// Keys come from data/barItems.js. (The value is the bottle_name column,
// which the page doesn't ask for yet, so it's '' for now.)
// barError: true when the last My Bar change couldn't be saved.
// ratings: the signed-in person's own star ratings, by recipe slug, filled in
// one recipe at a time as recipe pages ask (0 means they haven't rated it).
const NO_RATINGS = Object.freeze({});
const SERVER_STATE = Object.freeze({
  status: 'unknown',
  user: null,
  signInOpen: false,
  favorites: null,
  bar: null,
  barError: false,
  ratings: NO_RATINGS,
});

let state = SERVER_STATE;
let initialized = false;
let clientPromise = null;
const listeners = new Set();

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function hasStoredSession() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    // Private mode or storage blocked: treated as signed out.
    return false;
  }
}

function loadClient() {
  if (!clientPromise) {
    clientPromise = import('./supabaseClient')
      .then(({ default: createBrowserClient }) => {
        const client = createBrowserClient(STORAGE_KEY);
        // Fires once straight away with the saved session (or none), then on
        // every sign in, sign out and token refresh. Keep this callback free
        // of awaits on the client: Supabase holds a lock while it runs.
        client.auth.onAuthStateChange((_event, session) => {
          const user = session?.user ? { id: session.user.id, email: session.user.email } : null;
          const unchanged = (user?.id ?? null) === (state.user?.id ?? null) && state.status !== 'loading';
          if (unchanged) return;
          setState({
            status: user ? 'signedIn' : 'signedOut',
            user,
            favorites: null,
            bar: null,
            barError: false,
            ratings: NO_RATINGS,
            ...(user ? { signInOpen: false } : {}),
          });
          // Deferred so the queries run after Supabase lets go of its lock.
          if (user) {
            setTimeout(() => {
              loadFavorites(client, user.id);
              loadBar(client, user.id);
            }, 0);
          }
        });
        return client;
      })
      .catch((error) => {
        clientPromise = null;
        setState({ status: 'signedOut', user: null, favorites: null, bar: null, barError: false, ratings: NO_RATINGS });
        throw error;
      });
  }
  return clientPromise;
}

// ---- Favorites ----

// A signed-out visitor who taps the heart is asked to sign in. The recipe is
// remembered here and saved once they're in, even if the email link opens in
// a new tab. It lapses after an hour so an old tap can't save something later.
const PENDING_FAVORITE_KEY = 'cu-pending-favorite';
const PENDING_FAVORITE_MAX_AGE = 60 * 60 * 1000;

function setPendingFavorite(slug) {
  try {
    window.localStorage.setItem(PENDING_FAVORITE_KEY, JSON.stringify({ slug, at: Date.now() }));
  } catch {
    // Storage blocked: they'll just need to tap the heart again after signing in.
  }
}

function takePendingFavorite() {
  try {
    const stored = window.localStorage.getItem(PENDING_FAVORITE_KEY);
    if (!stored) return null;
    window.localStorage.removeItem(PENDING_FAVORITE_KEY);
    const { slug, at } = JSON.parse(stored);
    return typeof slug === 'string' && Date.now() - at < PENDING_FAVORITE_MAX_AGE ? slug : null;
  } catch {
    return null;
  }
}

async function loadFavorites(client, userId) {
  const { data, error } = await client
    .from('favorites')
    .select('recipe_slug')
    .order('created_at', { ascending: false });
  // Signed out, or someone else signed in, while this was loading.
  if (state.user?.id !== userId) return;
  setState({ favorites: error ? [] : data.map((row) => row.recipe_slug) });

  const pending = takePendingFavorite();
  if (pending && !state.favorites.includes(pending)) setFavorite(pending, true);
}

// Updates the heart straight away, then saves. If the save fails the heart
// goes back to how it was.
async function setFavorite(slug, shouldBeFavorite) {
  const userId = state.user?.id;
  const before = state.favorites || [];
  setState({
    favorites: shouldBeFavorite ? [slug, ...before.filter((s) => s !== slug)] : before.filter((s) => s !== slug),
  });

  let failed = false;
  try {
    const client = await loadClient();
    const { error } = shouldBeFavorite
      ? await client.from('favorites').insert({ recipe_slug: slug })
      : await client.from('favorites').delete().eq('recipe_slug', slug);
    // 23505 is "already saved" (say, from another tab), which is fine.
    failed = Boolean(error) && error.code !== '23505';
  } catch {
    failed = true;
  }

  if (state.user?.id !== userId) return;
  if (failed) {
    setState({ favorites: before });
    return;
  }
  trackEvent('recipe_favorite', { recipe_slug: slug, action: shouldBeFavorite ? 'add' : 'remove' });
}

export function toggleFavorite(slug) {
  if (!accountsEnabled) return;
  if (state.status !== 'signedIn') {
    setPendingFavorite(slug);
    openSignIn();
    return;
  }
  // Favorites still loading: ignore the tap rather than guess.
  if (!state.favorites) return;
  setFavorite(slug, !state.favorites.includes(slug));
}

// ---- My Bar ----

async function loadBar(client, userId) {
  const { data, error } = await client.from('bar_items').select('item_key, bottle_name');
  if (state.user?.id !== userId) return;
  setState({
    bar: error ? {} : Object.fromEntries(data.map((row) => [row.item_key, row.bottle_name || ''])),
    barError: Boolean(error),
  });
}

// Puts one item back to how it was (ticked or not) without
// touching changes made to other items in the meantime.
function restoreBarItem(key, previous) {
  const bar = { ...state.bar };
  if (previous === undefined) delete bar[key];
  else bar[key] = previous;
  setState({ bar, barError: true });
}

// Ticks or unticks an item. The checkbox updates straight away, then saves.
export async function setBarItem(key, owned) {
  if (state.status !== 'signedIn' || !state.bar) return;
  const userId = state.user.id;
  const previous = state.bar[key];
  if (owned === (previous !== undefined)) return;

  const bar = { ...state.bar };
  if (owned) bar[key] = '';
  else delete bar[key];
  setState({ bar, barError: false });

  let failed = false;
  try {
    const client = await loadClient();
    const { error } = owned
      ? await client.from('bar_items').insert({ item_key: key })
      : await client.from('bar_items').delete().eq('item_key', key);
    // 23505 is "already ticked" (say, from another tab), which is fine.
    failed = Boolean(error) && error.code !== '23505';
  } catch {
    failed = true;
  }

  if (state.user?.id !== userId) return;
  if (failed) {
    restoreBarItem(key, previous);
    return;
  }
  trackEvent('bar_item', { item_key: key, action: owned ? 'add' : 'remove' });
}

// ---- Ratings ----

// Votes are saved by /api/rate, never straight from the browser, because that
// route also keeps the recipe's public total in step. A signed-in visitor's
// request carries their sign-in token so the vote is saved against their
// account; a signed-out visitor's doesn't.
async function accessToken() {
  const client = await loadClient();
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? null;
}

const ratingLookups = new Set();

// Asks for the signed-in person's own rating of a recipe, once per page view.
export async function loadMyRating(slug) {
  if (state.status !== 'signedIn' || slug in state.ratings || ratingLookups.has(slug)) return;
  const userId = state.user.id;
  ratingLookups.add(slug);
  try {
    const token = await accessToken();
    if (!token) return;
    const res = await fetch(`/api/rate?slug=${encodeURIComponent(slug)}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const { rating } = await res.json();
    // Signed out, someone else signed in, or they rated it while this loaded.
    if (state.user?.id !== userId || slug in state.ratings) return;
    setState({ ratings: { ...state.ratings, [slug]: rating || 0 } });
  } catch {
    // The stars still work; they just start out empty.
  } finally {
    ratingLookups.delete(slug);
  }
}

// Sends a vote. voteId is only for a signed-out visitor changing the vote they
// just cast. Resolves to { ok, body }, where body is what /api/rate sent back.
export async function rateRecipe(slug, rating, voteId) {
  const userId = state.status === 'signedIn' ? state.user.id : null;
  try {
    const headers = { 'content-type': 'application/json' };
    if (userId) {
      const token = await accessToken();
      if (!token) return { ok: false, body: {} };
      headers.authorization = `Bearer ${token}`;
    }
    const res = await fetch('/api/rate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ slug, rating, ...(!userId && voteId && { voteId }) }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && userId && state.user?.id === userId) {
      setState({ ratings: { ...state.ratings, [slug]: rating } });
    }
    return { ok: res.ok, body };
  } catch {
    return { ok: false, body: {} };
  }
}

function init() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (!accountsEnabled) {
    state = { ...state, status: 'signedOut' };
    return;
  }

  if (hasStoredSession()) {
    state = { ...state, status: 'loading' };
    loadClient().catch(() => {});
  } else {
    state = { ...state, status: 'signedOut' };
  }

  // Signing in on another tab writes the session to localStorage. Pick it up
  // here so this tab's header updates too.
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue && !clientPromise) loadClient().catch(() => {});
  });
}

function subscribe(listener) {
  init();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  init();
  return state;
}

function getServerSnapshot() {
  return SERVER_STATE;
}

export function useAccount() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function openSignIn() {
  if (!accountsEnabled) return;
  setState({ signInOpen: true });
}

export function closeSignIn() {
  if (state.signInOpen) setState({ signInOpen: false });
}

// Where the email link and Google send the visitor back to. The page they were
// on rides along as ?next= so the callback can return them to it.
function callbackUrl() {
  const { origin, pathname, search } = window.location;
  const next = pathname.startsWith('/account/callback') ? '/' : `${pathname}${search}`;
  return `${origin}/account/callback?next=${encodeURIComponent(next)}`;
}

const GENERIC_ERROR = "Something went wrong and we couldn't start sign-in. Please try again.";

// Both sign-in functions resolve to an error message for the visitor, or null.
export async function signInWithEmail(email) {
  try {
    const client = await loadClient();
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl() },
    });
    return error ? error.message || GENERIC_ERROR : null;
  } catch {
    return GENERIC_ERROR;
  }
}

export async function signInWithGoogle() {
  try {
    const client = await loadClient();
    // On success this navigates away to Google, so nothing after it runs.
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callbackUrl() },
    });
    return error ? error.message || GENERIC_ERROR : null;
  } catch {
    return GENERIC_ERROR;
  }
}

export async function signOut() {
  try {
    const client = await loadClient();
    // 'local' signs out this browser only, not their phone too.
    await client.auth.signOut({ scope: 'local' });
  } catch {
    // If Supabase can't be reached, still clear this browser's state.
    setState({ status: 'signedOut', user: null, favorites: null, bar: null, barError: false, ratings: NO_RATINGS });
  }
}

// Used by /account/callback. Loads the client, lets it read the session out of
// the URL, and resolves to the full Supabase user, or null if the link was
// expired or already used.
export async function completeSignIn() {
  const client = await loadClient();
  const { data } = await client.auth.getSession();
  return data.session?.user ?? null;
}

// Permanently deletes the signed-in person's login, favorites and bar through
// /api/account/delete. Resolves to an error message for the visitor, or null.
export async function deleteAccount() {
  const fallback = "We couldn't delete your account. Please try again.";
  try {
    const client = await loadClient();
    const { data } = await client.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return 'Your sign-in has expired. Sign in again and retry.';

    const res = await fetch('/api/account/delete', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return body.error || fallback;
    }

    trackEvent('account_delete');
    // The login no longer exists, so this just clears this browser's copy.
    await client.auth.signOut({ scope: 'local' }).catch(() => {});
    setState({ status: 'signedOut', user: null, favorites: null, bar: null, barError: false, ratings: NO_RATINGS });
    return null;
  } catch {
    return fallback;
  }
}
