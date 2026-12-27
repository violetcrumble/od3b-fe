import { BOTTLE_SIZES, DEFAULT_SIZE, LOCATION_MAX } from '../data/barShelf';
import { useSyncExternalStore } from 'react';
import trackEvent, { reportError } from './analytics';

// Who's signed in, kept outside React as a small external store and read with
// useSyncExternalStore (same idea as ThcNoticeBar). Every page is prebuilt,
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
// firstName: the person's first name when their sign-in carries one (Google
// does, an email link doesn't), for the "Hi Bonnie" in the header. null otherwise.
// claimingRatings: true from sign-in until ratings this browser made signed
// out have been moved onto the account (see claimStoredRatings).
// favorites: null until loaded for the signed-in person, then an array of
// recipe slugs, newest first.
// favoritesError: true when the saved list couldn't be loaded. `favorites` is
// then an empty list so the hearts still work, and the account pages say the
// list didn't load instead of "Nothing saved yet".
// bar: null until loaded, then an object with a key for each ticked item.
// Keys are Bar Item keys from Strapi. (The value is the bottle_name column,
// which the page doesn't ask for yet, so it's '' for now.) Signed out it's the
// bar kept in this browser (see "My Bar before sign-in" below), in the same
// shape, so the page doesn't need to know which one it's showing.
// barError: true when the last My Bar change couldn't be saved.
// ratings: the signed-in person's own star ratings, by recipe slug, filled in
// one recipe at a time as recipe pages ask (0 means they haven't rated it).
// ratedRecipes: null until the account home asks for it, then every recipe
// they've rated as [{ slug, rating }], best first.
const NO_RATINGS = Object.freeze({});
const SERVER_STATE = Object.freeze({
  status: 'unknown',
  user: null,
  firstName: null,
  claimingRatings: false,
  signInOpen: false,
  favorites: null,
  favoritesError: false,
  bar: null,
  barError: false,
  bottles: null,
  bottlesError: false,
  deviceMerge: null,
  bottlesLeftOut: 0,
  sessionLost: null,
  ratings: NO_RATINGS,
  ratedRecipes: null,
});

let state = SERVER_STATE;
let initialized = false;
let clientPromise = null;
let signingOut = false;
let lastFailure = null;
const SESSION_WAIT = 10000;
const SESSION_ENDED_KEY = 'cu-session-ended';

function noteSessionEnded(ended) {
  try {
    if (ended) window.localStorage.setItem(SESSION_ENDED_KEY, '1');
    else window.localStorage.removeItem(SESSION_ENDED_KEY);
  } catch {
    return;
  }
}

function sessionEndedBefore() {
  try {
    return window.localStorage.getItem(SESSION_ENDED_KEY) !== null;
  } catch {
    return false;
  }
}

export function dismissSessionLost() {
  noteSessionEnded(false);
  setState({ sessionLost: null });
}
const listeners = new Set();

const ERROR_FLAGS = ['barError', 'bottlesError', 'favoritesError'];

function setState(patch) {
  ERROR_FLAGS.forEach((flag) => {
    if (patch[flag] === true && !state[flag]) reportError(flag, lastFailure);
  });
  lastFailure = null;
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

// Google sends given_name and full_name; an email-link account has neither.
function firstNameOf(user) {
  const meta = user?.user_metadata || {};
  const name = meta.given_name || meta.full_name || meta.name || '';
  return String(name).trim().split(/\s+/)[0] || null;
}

// The saved session holds the same user details, so the header can greet by
// name on first paint instead of showing "Account" and then jumping to the name
// once Supabase has loaded. If the stored shape ever changes this returns null
// and the header just says "Account" for that moment.
function storedFirstName() {
  try {
    return firstNameOf(JSON.parse(window.localStorage.getItem(STORAGE_KEY))?.user);
  } catch {
    return null;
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
          const hadSession = state.status === 'signedIn' || state.status === 'loading';
          const ended = !user && hadSession && !signingOut;
          if (ended || user) noteSessionEnded(ended);
          setState({
            sessionLost: ended ? 'ended' : null,
            status: user ? 'signedIn' : 'signedOut',
            user,
            firstName: firstNameOf(session?.user),
            claimingRatings: Boolean(user),
            favorites: null,
            favoritesError: false,
            // Signed in, the account's bar loads below. Signed out, it's this browser's.
            bar: user ? null : deviceBar(),
            bottles: user ? null : deviceBottles(),
            bottlesError: false,
            deviceMerge: null,
            bottlesLeftOut: 0,
            barError: false,
            ratings: NO_RATINGS,
            ratedRecipes: null,
            ...(user ? { signInOpen: false } : {}),
          });
          // Signed out: the next sign-in gets a fresh go at claiming ratings.
          if (!user) forgetClaimAttempt();
          if (!user) askToSignInForHeart();
          // Deferred so the queries run after Supabase lets go of its lock.
          if (user) {
            // Kept as a promise so loadRatedRecipes can wait for ratings made
            // signed out to land on the account before it lists them.
            claimPromise = new Promise((resolve) => {
              setTimeout(() => {
                loadFavorites(client, user.id);
                loadBar(client, user.id);
                loadBottles(client, user.id);
                claimStoredRatings(user.id).finally(resolve);
              }, 0);
            });
          }
        });
        return client;
      })
      .catch((error) => {
        reportError('session_load', error);
        clientPromise = null;
        setState({
          status: 'signedOut',
          sessionLost: hasStoredSession() ? 'failed' : null,
          user: null,
          favorites: null,
          bar: deviceBar(),
          bottles: deviceBottles(),
          bottlesError: false,
          barError: false,
          ratings: NO_RATINGS,
          ratedRecipes: null,
        });
        askToSignInForHeart();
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
  lastFailure = error;
  setState({ favorites: error ? [] : data.map((row) => row.recipe_slug), favoritesError: Boolean(error) });

  const pending = takePendingFavorite();
  if (pending && !state.favorites.includes(pending)) setFavorite(pending, true);

  const tapped = heartWhileLoading;
  heartWhileLoading = null;
  if (tapped && tapped !== pending && !error) setFavorite(tapped, !state.favorites.includes(tapped));
}

export async function reloadFavorites() {
  if (state.status !== 'signedIn') return;
  const userId = state.user.id;
  setState({ favorites: null, favoritesError: false });
  try {
    await loadFavorites(await loadClient(), userId);
  } catch {
    if (state.user?.id === userId) setState({ favorites: [], favoritesError: true });
  }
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
    // Undo this one recipe only, against the list as it is now. Other hearts
    // tapped while this was saving have their own saves and stay as they are.
    const now = (state.favorites || []).filter((s) => s !== slug);
    if (!shouldBeFavorite && before.includes(slug)) now.splice(Math.min(before.indexOf(slug), now.length), 0, slug);
    setState({ favorites: now });
    return;
  }
  trackEvent('recipe_favorite', { recipe_slug: slug, action: shouldBeFavorite ? 'add' : 'remove' });
}

let heartWhileLoading = null;

function askToSignInForHeart() {
  if (!heartWhileLoading) return;
  setPendingFavorite(heartWhileLoading);
  heartWhileLoading = null;
  openSignIn({ returnHere: true, trigger: 'favorite' });
}

export function toggleFavorite(slug) {
  if (!accountsEnabled) return;
  if (state.status === 'loading') {
    heartWhileLoading = slug;
    return;
  }
  if (state.status !== 'signedIn') {
    setPendingFavorite(slug);
    openSignIn({ returnHere: true, trigger: 'favorite' });
    return;
  }
  if (!state.favorites) {
    heartWhileLoading = slug;
    return;
  }
  setFavorite(slug, !state.favorites.includes(slug));
}

// ---- My Bar ----

// My Bar before sign-in. A signed-out visitor's ticks are kept in this browser
// as a list of Bar Item keys, so they can try My Bar without an account and
// nothing is sent to Supabase (the library isn't even downloaded). When they
// sign in, loadBar adds those bottles to the account and clears the list.
// Unlike the pending favorite this never lapses: an email link opened on
// another device leaves the list here, and it's added the next time they're
// signed in on this one.
const DEVICE_BAR_KEY = 'cu-local-bar';
// localStorage can be edited by hand, so only things shaped like a key are
// kept, and only so many. The checklist has well under a hundred items.
const DEVICE_BAR_MAX = 200;

function readDeviceBarKeys() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(DEVICE_BAR_KEY));
    if (!Array.isArray(stored)) return [];
    const keys = stored.filter((key) => typeof key === 'string' && key.length >= 1 && key.length <= 80);
    return [...new Set(keys)].slice(0, DEVICE_BAR_MAX);
  } catch {
    // Nothing saved, storage blocked, or not JSON: an empty bar.
    return [];
  }
}

function writeDeviceBarKeys(keys) {
  try {
    if (keys.length === 0) window.localStorage.removeItem(DEVICE_BAR_KEY);
    else window.localStorage.setItem(DEVICE_BAR_KEY, JSON.stringify(keys));
  } catch {
    // Storage blocked (private mode): the ticks last for this page view only.
  }
}

// This browser's bar in the shape `state.bar` uses.
function deviceBar() {
  return Object.fromEntries(readDeviceBarKeys().map((key) => [key, '']));
}

async function loadBar(client, userId) {
  const { data, error } = await client.from('bar_items').select('item_key, bottle_name');
  if (state.user?.id !== userId) return;
  if (error) {
    lastFailure = error;
    setState({ bar: {}, barError: true });
    return;
  }
  const bar = Object.fromEntries(data.map((row) => [row.item_key, row.bottle_name || '']));

  // Bottles ticked in this browser before signing in join the account's. The
  // two are combined: signing in never unticks anything.
  const deviceKeys = readDeviceBarKeys();
  const toAdd = deviceKeys.filter((key) => !(key in bar));
  if (toAdd.length > 0) {
    // ignoreDuplicates so a bottle another tab added a moment ago doesn't fail the rest.
    const { error: addError } = await client.from('bar_items').upsert(
      toAdd.map((key) => ({ user_id: userId, item_key: key })),
      { onConflict: 'user_id,item_key', ignoreDuplicates: true },
    );
    if (state.user?.id !== userId) return;
    if (!addError) {
      toAdd.forEach((key) => {
        bar[key] = '';
      });
      trackEvent('bar_claim', { item_count: toAdd.length });
    }
    // On an error the list stays in this browser and the next sign-in or page
    // load tries again. The account's own bottles still show.
    if (!addError) writeDeviceBarKeys([]);
  } else if (deviceKeys.length > 0) {
    // Everything here is already on the account.
    writeDeviceBarKeys([]);
  }

  setState({ bar, barError: false });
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
  if (!state.bar) return;
  const previous = state.bar[key];
  if (owned === (previous !== undefined)) return;

  // Signed out: this browser's bar. No network, so nothing to undo.
  if (state.status === 'signedOut') {
    if (!accountsEnabled) return;
    const deviceBarNow = { ...state.bar };
    if (owned) deviceBarNow[key] = '';
    else delete deviceBarNow[key];
    setState({ bar: deviceBarNow, barError: false });
    writeDeviceBarKeys(Object.keys(deviceBarNow));
    trackEvent('bar_item', { item_key: key, action: owned ? 'add' : 'remove', signed_in: false });
    return;
  }

  if (state.status !== 'signedIn') return;
  const userId = state.user.id;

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
  trackEvent('bar_item', { item_key: key, action: owned ? 'add' : 'remove', signed_in: true });
}

const DEVICE_BOTTLES_KEY = 'cu-local-bottles';
export const DEVICE_BOTTLES_MAX = 500;
export const ACCOUNT_BOTTLES_MAX = 1000;
const BOTTLE_KEY_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SAVE_DELAY = 500;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const pendingBottleSaves = new Map();
const bottleInserts = new Map();
const bottleSaveChains = new Map();
const savedBottleValues = new Map();
let flushListening = false;

function newBottleId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const clampFill = (fill) => Math.max(0, Math.min(100, Math.round(Number(fill) || 0)));

const cleanSize = (size) => (BOTTLE_SIZES.includes(Number(size)) ? Number(size) : DEFAULT_SIZE);
const cleanLocation = (location) => (typeof location === 'string' ? location.trim().slice(0, LOCATION_MAX) : '');

function cleanBottle(entry) {
  if (!entry || typeof entry.key !== 'string' || !BOTTLE_KEY_PATTERN.test(entry.key) || entry.key.length > 80) {
    return null;
  }
  const name = typeof entry.name === 'string' ? entry.name.trim().slice(0, 120) : '';
  if (!name) return null;
  const sealed = entry.sealed !== false;
  return {
    key: entry.key,
    name,
    sealed,
    fill: sealed ? 100 : clampFill(entry.fill),
    size: cleanSize(entry.size),
    location: cleanLocation(entry.location),
  };
}

function deviceBottles() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(DEVICE_BOTTLES_KEY));
    if (!Array.isArray(stored)) return [];
    let unnamed = false;
    const bottles = stored
      .map((entry) => {
        const bottle = cleanBottle(entry);
        if (!bottle) return null;
        const known = typeof entry.id === 'string' && UUID_PATTERN.test(entry.id);
        if (!known) unnamed = true;
        return { id: known ? entry.id : newBottleId(), ...bottle };
      })
      .filter(Boolean)
      .slice(0, DEVICE_BOTTLES_MAX);
    if (unnamed) writeDeviceBottles(bottles);
    return bottles;
  } catch {
    return [];
  }
}

function writeDeviceBottles(bottles) {
  try {
    if (bottles.length === 0) window.localStorage.removeItem(DEVICE_BOTTLES_KEY);
    else {
      window.localStorage.setItem(
        DEVICE_BOTTLES_KEY,
        JSON.stringify(
          bottles.map(({ id, key, name, sealed, fill, size, location }) => ({
            id,
            key,
            name,
            sealed,
            fill,
            size,
            location,
          })),
        ),
      );
    }
  } catch {
    return;
  }
}

const BOTTLE_COLUMNS = 'id, item_key, name, sealed, fill, size_ml, location';
const bottleRow = ({ id, key, name, sealed, fill, size, location }) => ({
  id,
  item_key: key,
  name,
  sealed,
  fill,
  size_ml: size,
  location: location || null,
});
const bottleFromRow = (row) => ({
  id: row.id,
  key: row.item_key,
  name: row.name,
  sealed: row.sealed,
  fill: row.fill,
  size: cleanSize(row.size_ml),
  location: cleanLocation(row.location),
});
const bottleValues = ({ sealed, fill, size, location }) => ({ sealed, fill, size, location });
const sameValues = (a, b) =>
  a.sealed === b.sealed && a.fill === b.fill && a.size === b.size && a.location === b.location;
const rememberSaved = (bottle) => savedBottleValues.set(bottle.id, bottleValues(bottle));

async function fetchBottles(client) {
  const { data, error } = await client
    .from('bar_bottles')
    .select(BOTTLE_COLUMNS)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true });
  if (error) throw error;
  return data.map(bottleFromRow);
}

const bottleNameId = (bottle) => `${bottle.key}|${bottle.name.trim().toLowerCase()}`;

function unclaimedDeviceBottles(accountBottles) {
  const known = new Set(accountBottles.map((bottle) => bottle.id));
  return deviceBottles().filter((bottle) => !known.has(bottle.id));
}

async function claimBottles(client, userId, accountBottles, wanted, leftover = []) {
  const claimed = wanted.slice(0, Math.max(0, ACCOUNT_BOTTLES_MAX - accountBottles.length));
  const leftOut = wanted.slice(claimed.length);
  if (claimed.length === 0) {
    if (state.user?.id === userId) writeDeviceBottles([...leftOut, ...leftover]);
    return { bottles: accountBottles, failed: false, leftOut: leftOut.length };
  }
  const { error } = await client
    .from('bar_bottles')
    .upsert(claimed.map(bottleRow), { onConflict: 'id', ignoreDuplicates: true });
  if (error) {
    lastFailure = error;
    return { bottles: accountBottles, failed: true, leftOut: 0 };
  }
  const bottles = await fetchBottles(client);
  if (state.user?.id === userId) {
    writeDeviceBottles([...leftOut, ...leftover]);
    trackEvent('bar_bottle_claim', { bottle_count: claimed.length });
  }
  return { bottles, failed: false, leftOut: leftOut.length };
}

async function loadBottles(client, userId) {
  let bottles;
  let mergeFailed = false;
  let deviceMerge = null;
  let bottlesLeftOut = 0;
  try {
    bottles = await fetchBottles(client);
    const fresh = state.user?.id === userId ? unclaimedDeviceBottles(bottles) : [];
    if (fresh.length > 0 && bottles.length > 0) {
      const names = new Set(bottles.map(bottleNameId));
      deviceMerge = { count: fresh.length, same: fresh.filter((bottle) => names.has(bottleNameId(bottle))).length };
    } else if (fresh.length > 0) {
      const result = await claimBottles(client, userId, bottles, fresh);
      bottles = result.bottles;
      mergeFailed = result.failed;
      bottlesLeftOut = result.leftOut;
    } else if (state.user?.id === userId && deviceBottles().length > 0) writeDeviceBottles([]);
  } catch (error) {
    lastFailure = error;
    if (state.user?.id === userId) setState({ bottles: [], bottlesError: true });
    return;
  }
  if (state.user?.id !== userId) return;
  savedBottleValues.clear();
  bottles.forEach(rememberSaved);
  setState({ bottles, bottlesError: false, deviceMerge, bottlesLeftOut, ...(mergeFailed ? { barError: true } : {}) });
}

export async function resolveDeviceMerge(choice) {
  if (state.status !== 'signedIn' || !state.deviceMerge || !state.bottles) return;
  const userId = state.user.id;
  if (choice === 'none') {
    writeDeviceBottles([]);
    setState({ deviceMerge: null });
    trackEvent('bar_bottle_merge', { merge_choice: 'none', bottle_count: 0 });
    return;
  }
  const fresh = unclaimedDeviceBottles(state.bottles);
  const names = new Set(state.bottles.map(bottleNameId));
  const wanted = choice === 'new' ? fresh.filter((bottle) => !names.has(bottleNameId(bottle))) : fresh;
  try {
    const result = await claimBottles(await loadClient(), userId, state.bottles, wanted);
    if (state.user?.id !== userId) return;
    if (result.failed) {
      setState({ barError: true });
      return;
    }
    savedBottleValues.clear();
    result.bottles.forEach(rememberSaved);
    setState({ bottles: result.bottles, deviceMerge: null, bottlesLeftOut: result.leftOut, barError: false });
    trackEvent('bar_bottle_merge', { merge_choice: choice, bottle_count: wanted.length - result.leftOut });
  } catch (error) {
    lastFailure = error;
    if (state.user?.id === userId) setState({ barError: true });
  }
}

export async function reloadBottles() {
  if (state.status !== 'signedIn') return;
  const userId = state.user.id;
  setState({ bottles: null, bottlesError: false });
  try {
    await loadBottles(await loadClient(), userId);
  } catch {
    if (state.user?.id === userId) setState({ bottles: [], bottlesError: true });
  }
}

export const bottlesMax = () => (state.status === 'signedOut' ? DEVICE_BOTTLES_MAX : ACCOUNT_BOTTLES_MAX);
export const canAddBottles = (count) => (state.bottles?.length || 0) + count <= bottlesMax();

export async function addBottles(entries) {
  if (!state.bottles || state.bottlesError || !accountsEnabled) return;
  const clean = entries.map(cleanBottle).filter(Boolean);
  if (clean.length === 0) return;
  const signedIn = state.status === 'signedIn';
  if (!signedIn && state.status !== 'signedOut') return;
  if (!canAddBottles(clean.length)) return;

  const added = clean.map((bottle) => ({ id: newBottleId(), ...bottle }));
  const event = { item_key: clean[0].key, bottle_count: clean.length, signed_in: signedIn };

  if (!signedIn) {
    const bottles = [...state.bottles, ...added];
    setState({ bottles, barError: false });
    writeDeviceBottles(bottles);
    trackEvent('bar_bottle_add', event);
    return;
  }

  const userId = state.user.id;
  setState({ bottles: [...state.bottles, ...added], barError: false });

  const insert = (async () => {
    try {
      const client = await loadClient();
      const { error } = await client.from('bar_bottles').insert(added.map(bottleRow));
      return !error;
    } catch {
      return false;
    }
  })();
  added.forEach((bottle) => bottleInserts.set(bottle.id, insert));
  const saved = await insert;
  added.forEach((bottle) => bottleInserts.delete(bottle.id));

  if (state.user?.id !== userId) return;
  if (!saved) {
    const failedIds = new Set(added.map((bottle) => bottle.id));
    setState({ bottles: state.bottles.filter((bottle) => !failedIds.has(bottle.id)), barError: true });
    return;
  }
  added.forEach(rememberSaved);
  trackEvent('bar_bottle_add', event);
}

async function saveBottle(id, userId) {
  if (bottleInserts.has(id) && !(await bottleInserts.get(id))) return false;
  const bottle = state.bottles?.find((entry) => entry.id === id);
  if (!bottle || state.user?.id !== userId) return false;
  const sent = bottleValues(bottle);
  const before = savedBottleValues.get(id);
  const columns = {
    sealed: sent.sealed,
    fill: sent.fill,
    size_ml: sent.size,
    location: sent.location || null,
  };
  if (before) {
    if (before.sealed === sent.sealed) delete columns.sealed;
    if (before.fill === sent.fill) delete columns.fill;
    if (before.size === sent.size) delete columns.size_ml;
    if (before.location === sent.location) delete columns.location;
  }
  if (Object.keys(columns).length === 0) return true;
  let failed = false;
  try {
    const client = await loadClient();
    const { error } = await client
      .from('bar_bottles')
      .update({ ...columns, updated_at: new Date().toISOString() })
      .eq('id', id);
    failed = Boolean(error);
  } catch {
    failed = true;
  }
  if (state.user?.id !== userId) return false;
  if (!failed) {
    savedBottleValues.set(id, sent);
    return true;
  }
  const last = savedBottleValues.get(id);
  const bottles = state.bottles.map((entry) => {
    const untouched = entry.id === id && sameValues(entry, sent);
    return untouched && last && !pendingBottleSaves.has(id) ? { ...entry, ...last } : entry;
  });
  setState({ bottles, barError: true });
  return false;
}

function runBottleSave(id, userId, waiters = []) {
  const next = (bottleSaveChains.get(id) || Promise.resolve()).then(() => saveBottle(id, userId)).catch(() => false);
  bottleSaveChains.set(id, next);
  next.then((saved) => {
    if (bottleSaveChains.get(id) === next) bottleSaveChains.delete(id);
    waiters.forEach((resolve) => resolve(saved));
  });
}

function flushBottleSaves() {
  if (document.visibilityState !== 'hidden') return;
  [...pendingBottleSaves.entries()].forEach(([id, { timer, userId, waiters }]) => {
    clearTimeout(timer);
    pendingBottleSaves.delete(id);
    runBottleSave(id, userId, waiters);
  });
}

function scheduleBottleSave(id, userId) {
  if (!flushListening) {
    flushListening = true;
    document.addEventListener('visibilitychange', flushBottleSaves);
  }
  const waiting = pendingBottleSaves.get(id);
  clearTimeout(waiting?.timer);
  const waiters = waiting?.waiters || [];
  const timer = setTimeout(() => {
    pendingBottleSaves.delete(id);
    runBottleSave(id, userId, waiters);
  }, SAVE_DELAY);
  pendingBottleSaves.set(id, { timer, userId, waiters });
  return new Promise((resolve) => {
    waiters.push(resolve);
  });
}

export function updateBottle(id, patch) {
  if (!state.bottles?.some((bottle) => bottle.id === id)) return Promise.resolve(false);
  const bottles = state.bottles.map((bottle) => {
    if (bottle.id !== id) return bottle;
    const sealed = patch.sealed ?? bottle.sealed;
    return {
      ...bottle,
      sealed,
      fill: sealed ? 100 : clampFill(patch.fill ?? bottle.fill),
      size: cleanSize(patch.size ?? bottle.size),
      location: cleanLocation(patch.location ?? bottle.location),
    };
  });
  setState({ bottles, barError: false });

  if (state.status === 'signedOut') {
    writeDeviceBottles(bottles);
    return Promise.resolve(true);
  }
  return state.status === 'signedIn' ? scheduleBottleSave(id, state.user.id) : Promise.resolve(false);
}

export async function editBottles(ids, { name, key }) {
  const nextName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
  const wanted = new Set(ids);
  const before = new Map(
    (state.bottles || []).filter((bottle) => wanted.has(bottle.id)).map((bottle) => [bottle.id, bottle]),
  );
  if (!nextName || before.size === 0) return false;
  const keyFor = (bottle) => key || bottle.key;
  if ([...before.values()].every((bottle) => bottle.name === nextName && bottle.key === keyFor(bottle))) return true;
  const bottles = state.bottles.map((bottle) =>
    before.has(bottle.id) ? { ...bottle, name: nextName, key: keyFor(bottle) } : bottle,
  );
  setState({ bottles, barError: false });

  if (state.status === 'signedOut') {
    writeDeviceBottles(bottles);
    return true;
  }
  if (state.status !== 'signedIn') return true;

  const userId = state.user.id;
  let failed = false;
  try {
    await Promise.allSettled([...before.keys()].map((id) => bottleInserts.get(id)).filter(Boolean));
    const client = await loadClient();
    const { error } = await client
      .from('bar_bottles')
      .update({ name: nextName, ...(key ? { item_key: key } : {}), updated_at: new Date().toISOString() })
      .in('id', [...before.keys()]);
    failed = Boolean(error);
  } catch {
    failed = true;
  }

  if (state.user?.id !== userId) return false;
  if (failed) {
    setState({
      bottles: state.bottles.map((bottle) => {
        const old = before.get(bottle.id);
        return old && bottle.name === nextName && bottle.key === keyFor(old)
          ? { ...bottle, name: old.name, key: old.key }
          : bottle;
      }),
      barError: true,
    });
    return false;
  }
  return true;
}

export async function changeLocation(from, to) {
  const next = cleanLocation(to);
  const affected = (state.bottles || []).filter((bottle) => bottle.location === from);
  if (!from || next === from || affected.length === 0) return true;
  const ids = new Set(affected.map((bottle) => bottle.id));
  const bottles = state.bottles.map((bottle) => (ids.has(bottle.id) ? { ...bottle, location: next } : bottle));
  setState({ bottles, barError: false });

  if (state.status === 'signedOut') {
    writeDeviceBottles(bottles);
    return true;
  }
  if (state.status !== 'signedIn') return true;

  const userId = state.user.id;
  let failed = false;
  try {
    await Promise.allSettled(
      [...ids].flatMap((id) => [bottleInserts.get(id), bottleSaveChains.get(id)]).filter(Boolean),
    );
    const client = await loadClient();
    const { error } = await client
      .from('bar_bottles')
      .update({ location: next || null, updated_at: new Date().toISOString() })
      .eq('location', from);
    failed = Boolean(error);
  } catch {
    failed = true;
  }

  if (state.user?.id !== userId) return false;
  if (failed) {
    setState({
      bottles: state.bottles.map((bottle) =>
        ids.has(bottle.id) && bottle.location === next ? { ...bottle, location: from } : bottle,
      ),
      barError: true,
    });
    return false;
  }
  ids.forEach((id) => {
    const last = savedBottleValues.get(id);
    if (last) savedBottleValues.set(id, { ...last, location: next });
  });
  return true;
}

export async function removeBottle(id) {
  const index = state.bottles?.findIndex((bottle) => bottle.id === id) ?? -1;
  if (index === -1) return false;
  const removed = state.bottles[index];
  const bottles = state.bottles.filter((bottle) => bottle.id !== id);
  setState({ bottles, barError: false });
  const event = { item_key: removed.key, signed_in: state.status === 'signedIn' };

  if (state.status === 'signedOut') {
    writeDeviceBottles(bottles);
    trackEvent('bar_bottle_remove', event);
    return true;
  }
  if (state.status !== 'signedIn') return false;

  const userId = state.user.id;
  const waiting = pendingBottleSaves.get(id);
  clearTimeout(waiting?.timer);
  pendingBottleSaves.delete(id);
  waiting?.waiters.forEach((resolve) => resolve(false));
  if (bottleInserts.has(id) && !(await bottleInserts.get(id))) return true;
  let failed = false;
  try {
    const client = await loadClient();
    const { error } = await client.from('bar_bottles').delete().eq('id', id);
    failed = Boolean(error);
  } catch {
    failed = true;
  }

  if (state.user?.id !== userId) return true;
  if (failed) {
    const restored = [...state.bottles];
    restored.splice(Math.min(index, restored.length), 0, removed);
    setState({ bottles: restored, barError: true });
    return false;
  }
  savedBottleValues.delete(id);
  trackEvent('bar_bottle_remove', event);
  return true;
}

export async function loadShare() {
  if (state.status !== 'signedIn') return null;
  const client = await loadClient();
  const { data, error } = await client.from('bar_shares').select('handle, display_name, show_levels').maybeSingle();
  if (error) throw error;
  return data ? { handle: data.handle, name: data.display_name || '', levels: data.show_levels } : null;
}

export async function saveShare({ handle, name, levels }, wasOn) {
  if (state.status !== 'signedIn') return { error: 'failed' };
  try {
    const client = await loadClient();
    const { error } = await client
      .from('bar_shares')
      .upsert(
        { user_id: state.user.id, handle, display_name: name || null, show_levels: levels },
        { onConflict: 'user_id' },
      );
    if (error) return { error: error.code === '23505' ? 'taken' : 'failed' };
    if (!wasOn) trackEvent('bar_share', { share_action: 'on' });
    return { share: { handle, name, levels } };
  } catch {
    return { error: 'failed' };
  }
}

export async function stopShare() {
  if (state.status !== 'signedIn') return false;
  try {
    const client = await loadClient();
    const { error } = await client.from('bar_shares').delete().eq('user_id', state.user.id);
    if (error) return false;
    trackEvent('bar_share', { share_action: 'off' });
    return true;
  } catch {
    return false;
  }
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

let claimPromise = Promise.resolve();
let ratedRecipesLoading = false;

// Asks for every recipe the signed-in person has rated, for the account home.
// Safe to call on each visit: it refreshes the list, so a rating changed on a
// recipe page since last time shows up.
export async function loadRatedRecipes() {
  if (state.status !== 'signedIn' || ratedRecipesLoading) return;
  const userId = state.user.id;
  ratedRecipesLoading = true;
  try {
    // Ratings being moved over from signed-out voting should be in the list,
    // but a slow claim doesn't get to hold the account home up for long.
    await Promise.race([claimPromise, new Promise((resolve) => setTimeout(resolve, 4000))]);
    const token = await accessToken();
    if (!token) return;
    const res = await fetch('/api/rate', { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    const { ratings: rated } = await res.json();
    if (state.user?.id !== userId) return;
    // Recipe pages read the same answers from `ratings`, so fill that in too.
    const bySlug = Object.fromEntries(rated.map(({ slug, rating }) => [slug, rating]));
    setState({ ratedRecipes: rated, ratings: { ...state.ratings, ...bySlug } });
  } catch {
    // The account home just leaves the row out.
  } finally {
    ratedRecipesLoading = false;
  }
}

const STORED_RATING_PREFIX = 'recipe-rating-';
const STORED_VOTE_ID_PREFIX = 'recipe-vote-id-';
const CLAIMED = 'claimed';

const CLAIM_TRIED_KEY = 'cu-ratings-claim-tried';

function forgetClaimAttempt() {
  try {
    window.sessionStorage.removeItem(CLAIM_TRIED_KEY);
  } catch {
    // Storage blocked: nothing was remembered either.
  }
}

// Run after sign-in. Ratings this browser made while signed out (kept in
// localStorage by components/RecipeRating) are sent to /api/rate, which moves
// them onto the account. Otherwise the account would show those recipes as
// unrated and rating one again would count the person twice.
//
// Only a rating with its vote id can be moved: the id is the proof it's theirs.
// Ratings from before ids were kept (December 2026) stay anonymous.
async function claimStoredRatings(userId) {
  try {
    let entries = [];
    try {
      // One try per sign-in in this tab. Without this a claim that keeps
      // failing would be sent again on every page load.
      if (window.sessionStorage.getItem(CLAIM_TRIED_KEY)) return;
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const name = window.localStorage.key(i);
        if (!name.startsWith(STORED_RATING_PREFIX)) continue;
        const slug = name.slice(STORED_RATING_PREFIX.length);
        const voteId = window.localStorage.getItem(STORED_VOTE_ID_PREFIX + slug);
        // No id to prove it with, or already sent on an earlier sign-in.
        if (!voteId || voteId === CLAIMED) continue;
        entries.push({ slug, voteId });
      }
      // The route takes 50 at a time; any more go on the next sign-in.
      entries = entries.slice(0, 50);
      if (entries.length === 0) return;
      window.sessionStorage.setItem(CLAIM_TRIED_KEY, '1');
    } catch {
      // Storage blocked: nothing to claim.
      return;
    }

    const token = await accessToken();
    if (!token) return;
    const res = await fetch('/api/rate', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ claim: entries }),
    });
    if (!res.ok) return;
    const { ratings: claimed = {} } = await res.json();

    // The star values stay put, so signed out this browser still says "you
    // rated this". Only the ids are swapped for a marker so they aren't resent.
    entries.forEach(({ slug }) => {
      try {
        window.localStorage.setItem(STORED_VOTE_ID_PREFIX + slug, CLAIMED);
      } catch {
        // Storage filled up or got blocked: it's resent next time, which is harmless.
      }
    });

    if (state.user?.id !== userId) return;
    // A rating they've made on the account in the meantime stays as it is.
    const ratings = { ...claimed };
    Object.entries(state.ratings).forEach(([slug, rating]) => {
      if (rating || !(slug in ratings)) ratings[slug] = rating;
    });
    setState({ ratings });
  } catch {
    // Not claimed this time; the next sign-in tries again.
  } finally {
    // The rating widget holds its stars until this is false.
    if (state.user?.id === userId && state.claimingRatings) setState({ claimingRatings: false });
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
    state = { ...state, status: 'loading', firstName: storedFirstName() };
    loadClient().catch(() => {});
    window.setTimeout(() => {
      if (state.status !== 'loading') return;
      setState({ status: 'signedOut', sessionLost: 'failed', user: null, bar: deviceBar(), bottles: deviceBottles() });
      askToSignInForHeart();
    }, SESSION_WAIT);
  } else {
    state = {
      ...state,
      status: 'signedOut',
      sessionLost: sessionEndedBefore() ? 'ended' : null,
      bar: deviceBar(),
      bottles: deviceBottles(),
    };
  }

  // Signing in on another tab writes the session to localStorage. Pick it up
  // here so this tab's header updates too.
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue && !clientPromise) loadClient().catch(() => {});
    const deviceBarChanged = event.key === null || event.key === DEVICE_BAR_KEY || event.key === DEVICE_BOTTLES_KEY;
    if (deviceBarChanged && state.status === 'signedOut' && !state.sessionLost) {
      setState({ bar: deviceBar(), bottles: deviceBottles() });
    }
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

// True when sign-in was opened part way through something (tapping a heart),
// so the visitor comes back to the page they were on, not the account home.
let signInReturnsHere = false;

// What opened sign-in ('nav', 'favorite', 'my_bar_notice'...), for analytics.
let signInTrigger = 'other';

// Buttons may pass this straight to onClick, so `options` can be a click
// event. Only a real `returnHere: true` and a string `trigger` count.
export function openSignIn(options) {
  if (!accountsEnabled) return;
  signInReturnsHere = options?.returnHere === true;
  signInTrigger = typeof options?.trigger === 'string' ? options.trigger : 'other';
  if (!state.signInOpen) {
    trackEvent('sign_in_open', { sign_in_trigger: signInTrigger, page_path: window.location.pathname });
  }
  setState({ signInOpen: true });
}

// Sign-in finishes on /account/callback, after a trip to Google or an email
// link, so what prompted it and the page it started on are kept in this
// browser for the sign_up / login event to pick up. A link opened in another
// browser simply has neither. The path has no query string.
const SIGN_IN_ORIGIN_KEY = 'cu-sign-in-origin';
const SIGN_IN_ORIGIN_MAX_AGE = 24 * 60 * 60 * 1000;

function rememberSignInOrigin() {
  try {
    window.localStorage.setItem(
      SIGN_IN_ORIGIN_KEY,
      JSON.stringify({ trigger: signInTrigger, path: window.location.pathname, at: Date.now() }),
    );
  } catch {
    // Storage is blocked: the event goes without them.
  }
}

// Read once, then removed. Resolves to { trigger, path }, either of which can
// be ''.
export function takeSignInOrigin() {
  const none = { trigger: '', path: '' };
  try {
    const stored = window.localStorage.getItem(SIGN_IN_ORIGIN_KEY);
    if (!stored) return none;
    window.localStorage.removeItem(SIGN_IN_ORIGIN_KEY);
    const { trigger, path, at } = JSON.parse(stored);
    if (typeof at !== 'number' || Date.now() - at > SIGN_IN_ORIGIN_MAX_AGE) return none;
    return {
      trigger: typeof trigger === 'string' && /^[a-z_]{1,40}$/.test(trigger) ? trigger : '',
      path: typeof path === 'string' && path.startsWith('/') && path.length <= 200 ? path : '',
    };
  } catch {
    return none;
  }
}

export function closeSignIn() {
  if (state.signInOpen) setState({ signInOpen: false });
}

// Where the email link and Google send the visitor back to. The page to land on
// rides along as ?next=. That's the account home, unless they were part way
// through something (see signInReturnsHere) or already on an account page such
// as My Bar, in which case they come back to where they were.
function callbackUrl() {
  const { origin, pathname, search } = window.location;
  const onCallback = pathname.startsWith('/account/callback');
  const stayHere = !onCallback && (signInReturnsHere || pathname.startsWith('/account/'));
  const next = stayHere ? `${pathname}${search}` : '/account';
  return `${origin}/account/callback?next=${encodeURIComponent(next)}`;
}

const GENERIC_ERROR = "Something went wrong and we couldn't start sign-in. Please try again.";

// Both sign-in functions resolve to an error message for the visitor, or null.
export async function signInWithEmail(email) {
  try {
    const client = await loadClient();
    rememberSignInOrigin();
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl() },
    });
    return error ? error.message || GENERIC_ERROR : null;
  } catch {
    return GENERIC_ERROR;
  }
}

export const signInCodeEnabled = process.env.NEXT_PUBLIC_SIGN_IN_CODE === '1';

export async function signInWithCode(email, code) {
  try {
    const client = await loadClient();
    const { data, error } = await client.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error || !data?.user) return "That code didn't work. Check it, or ask for a new email.";
    const confirmedAt = Date.parse(data.user.email_confirmed_at || data.user.created_at);
    const origin = takeSignInOrigin();
    trackEvent(Date.now() - confirmedAt < 5 * 60 * 1000 ? 'sign_up' : 'login', {
      method: 'email_code',
      sign_in_trigger: origin.trigger,
      start_path: origin.path,
    });
    return null;
  } catch (error) {
    reportError('sign_in_code', error);
    return GENERIC_ERROR;
  }
}

export async function signInWithGoogle() {
  try {
    const client = await loadClient();
    rememberSignInOrigin();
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
  signingOut = true;
  try {
    const client = await loadClient();
    // 'local' signs out this browser only, not their phone too.
    await client.auth.signOut({ scope: 'local' });
  } catch {
    // If Supabase can't be reached, still clear this browser's state.
    setState({
      status: 'signedOut',
      user: null,
      favorites: null,
      bar: deviceBar(),
      bottles: deviceBottles(),
      bottlesError: false,
      barError: false,
      ratings: NO_RATINGS,
      ratedRecipes: null,
    });
  } finally {
    signingOut = false;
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
    signingOut = true;
    await client.auth.signOut({ scope: 'local' }).catch(() => {});
    signingOut = false;
    setState({
      status: 'signedOut',
      sessionLost: null,
      user: null,
      favorites: null,
      bar: deviceBar(),
      bottles: deviceBottles(),
      bottlesError: false,
      barError: false,
      ratings: NO_RATINGS,
      ratedRecipes: null,
    });
    return null;
  } catch {
    return fallback;
  }
}
