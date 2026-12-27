import { createHmac } from 'crypto';
import { createClient } from '@supabase/supabase-js';
import fromAnotherSite from '../../utils/sameOrigin';

const STRAPI_URL = process.env.STRAPIBASEURL;
// `npm run dev:local` points STRAPIBASEURL at local Strapi, which has its own
// API tokens and turns production's away with a 401. So a local Strapi gets
// STRAPI_LOCAL_API_TOKEN when it's set (drafts/local-strapi-rating-token.js in
// the parent folder makes one).
const STRAPI_IS_LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(STRAPI_URL || '');
const STRAPI_TOKEN = (STRAPI_IS_LOCAL && process.env.STRAPI_LOCAL_API_TOKEN) || process.env.STRAPI_API_TOKEN;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_READY = Boolean(SUPABASE_URL && SERVICE_ROLE_KEY);

const SIGNED_OUT_DAILY_LIMIT = 30;
// The widget lets a signed-out visitor change a vote for 8 seconds. The extra
// is slack for a slow connection.
const SIGNED_OUT_CHANGE_WINDOW_MS = 10 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// How Supabase says "that table doesn't exist": schema.sql hasn't been run.
const MISSING_TABLE = new Set(['PGRST205', '42P01']);

let admin = null;
function supabase() {
  if (!admin) {
    admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return admin;
}

// Which Strapi these votes count against ("localhost:1337" with npm run
// dev:local), so test votes never mix into the real totals.
function voteSource() {
  return new URL(STRAPI_URL).host;
}

// A marker for a signed-out visitor, made from their IP address and today's
// date. It's different every day and can't be turned back into the address;
// the address itself is never stored. The key is made from the service role
// key, which never leaves the server, so there's no extra secret to set up.
function voterHash(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim();
  const ip = forwarded || req.socket?.remoteAddress || 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const key = createHmac('sha256', SERVICE_ROLE_KEY).update('recipe-rating-voter').digest();
  return createHmac('sha256', key).update(`${ip}|${day}`).digest('base64url');
}

// The signed-in person the request's token belongs to: a user id, null when
// there's no token, or false when there is one and it's no good.
async function requestUserId(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await supabase().auth.getUser(token);
  return error || !data?.user ? false : data.user.id;
}

function validSlug(slug) {
  return typeof slug === 'string' && /^[a-z0-9-]{1,200}$/.test(slug);
}

// GET /api/rate (no slug): every vote the signed-in person has cast, best
// first and newest first within the same stars. The account home's "Your top
// rated" row is built from this.
async function getAllMyRatings(req, res) {
  const userId = await requestUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Sign in first' });
  }
  const { data, error } = await supabase()
    .from('recipe_votes')
    .select('recipe_slug, rating')
    .eq('source', voteSource())
    .eq('user_id', userId)
    .order('rating', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(1000);
  if (error) {
    console.error('Ratings lookup failed:', error.message);
    return res.status(502).json({ error: 'Could not look up your ratings' });
  }
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(200).json({ ratings: data.map((vote) => ({ slug: vote.recipe_slug, rating: vote.rating })) });
}

// GET /api/rate?slug=... : the signed-in person's own vote on a recipe.
async function getMyRating(req, res) {
  const { slug } = req.query;
  if (slug === undefined) return getAllMyRatings(req, res);
  if (!validSlug(slug)) {
    return res.status(400).json({ error: 'A valid recipe slug is required' });
  }
  const userId = await requestUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Sign in first' });
  }
  const { data, error } = await supabase()
    .from('recipe_votes')
    .select('rating')
    .eq('source', voteSource())
    .eq('recipe_slug', slug)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) {
    console.error('Rating lookup failed:', error.message);
    return res.status(502).json({ error: 'Could not look up your rating' });
  }
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(200).json({ rating: data?.rating ?? null });
}

// Saves the vote row. Resolves to { voteId } or { status, body } to send back.
async function saveVote({ req, source, slug, rating, voteId, userId }) {
  const votes = supabase().from('recipe_votes');

  if (userId) {
    const { data, error } = await votes
      .upsert(
        { source, recipe_slug: slug, user_id: userId, rating, updated_at: new Date().toISOString() },
        { onConflict: 'source,recipe_slug,user_id' },
      )
      .select('id')
      .single();
    if (error) throw new Error(error.message);
    return { voteId: data.id };
  }

  if (voteId !== undefined) {
    // Only a recent signed-out vote on this recipe can be changed this way.
    // The id is long and random, so having it is the proof it's theirs.
    const { data, error } = await votes
      .update({ rating, updated_at: new Date().toISOString() })
      .eq('id', voteId)
      .eq('source', source)
      .eq('recipe_slug', slug)
      .is('user_id', null)
      .not('voter_hash', 'is', null)
      .gt('created_at', new Date(Date.now() - SIGNED_OUT_CHANGE_WINDOW_MS).toISOString())
      .select('id');
    if (error) throw new Error(error.message);
    if (!data.length) {
      return { status: 409, body: { error: 'That rating can no longer be changed', code: 'change_expired' } };
    }
    return { voteId };
  }

  const hash = voterHash(req);
  const { count, error: countError } = await votes.select('id', { count: 'exact', head: true }).eq('voter_hash', hash);
  if (countError) throw new Error(countError.message);
  if (count >= SIGNED_OUT_DAILY_LIMIT) {
    return { status: 429, body: { error: "That's a lot of ratings for one day. Try again tomorrow.", code: 'limit' } };
  }

  const { data, error } = await votes
    .insert({ source, recipe_slug: slug, rating, voter_hash: hash })
    .select('id')
    .single();
  // 23505: the one-vote-per-visitor-per-day index already has this one.
  if (error?.code === '23505') {
    return { status: 409, body: { error: 'You already rated this recipe', code: 'already' } };
  }
  if (error) throw new Error(error.message);
  return { voteId: data.id };
}

const CLAIM_LIMIT = 50;

// POST /api/rate with { claim: [{ slug, voteId }] }: someone has just signed
// in, and these are the recipes their browser remembers rating while signed
// out. Each of those votes that can be shown to be theirs is moved onto the
// account. No vote is added or removed, so totals and Strapi stay as they are.
async function claimRatings(req, res) {
  const userId = await requestUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Sign in first' });
  }
  // Every entry needs the vote's id: it's long and random, so having it is the
  // proof the vote came from this browser. Nothing is ever matched on the
  // visitor marker alone, or someone on the same network could take a
  // stranger's vote.
  const entries = req.body.claim
    .filter((entry) => entry && validSlug(entry.slug) && typeof entry.voteId === 'string' && UUID.test(entry.voteId))
    .slice(0, CLAIM_LIMIT);

  const source = voteSource();
  const ratings = {};
  res.setHeader('Cache-Control', 'private, no-store');
  if (entries.length === 0) {
    return res.status(200).json({ ratings });
  }

  // A rating already on the account wins; the signed-out one stays anonymous.
  // One lookup for all of them, then the moves run together, so a long list
  // doesn't turn into a hundred round trips.
  const { data: mine, error: mineError } = await supabase()
    .from('recipe_votes')
    .select('recipe_slug')
    .eq('source', source)
    .eq('user_id', userId)
    .in(
      'recipe_slug',
      entries.map((entry) => entry.slug),
    );
  if (mineError) throw new Error(mineError.message);
  const alreadyRated = new Set(mine.map((vote) => vote.recipe_slug));

  await Promise.all(
    entries
      .filter((entry) => !alreadyRated.has(entry.slug))
      .map(async ({ slug, voteId }) => {
        // Only a signed-out vote can be claimed: no account on it, and still
        // carrying a visitor marker (a deleted account's votes have neither).
        const { data, error } = await supabase()
          .from('recipe_votes')
          .update({ user_id: userId, voter_hash: null, updated_at: new Date().toISOString() })
          .eq('id', voteId)
          .eq('source', source)
          .eq('recipe_slug', slug)
          .is('user_id', null)
          .not('voter_hash', 'is', null)
          .select('rating');
        // 23505: another tab claimed one for this recipe a moment ago.
        if (error?.code === '23505') return;
        if (error) throw new Error(error.message);
        if (data.length) ratings[slug] = data[0].rating;
      }),
  );

  return res.status(200).json({ ratings });
}

// Every vote is 1 to 5 stars, so the total can't be under 1 per vote or over
// 5 per vote. It never should be; this is a last guard on what Strapi shows.
function withinStarRange(ratingTotal, ratingCount) {
  return Math.min(Math.max(ratingTotal, ratingCount), ratingCount * 5);
}

// Writes a recipe's totals to Strapi. Resolves to whether it worked.
async function writeTotalsToStrapi(recipe, ratingCount, ratingTotal) {
  const updateRes = await fetch(`${STRAPI_URL}/api/recipes/${recipe.documentId}/rating-totals`, {
    method: 'PUT',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${STRAPI_TOKEN}`,
    },
    body: JSON.stringify({ data: { ratingCount, ratingTotal } }),
  });
  if (!updateRes.ok) {
    const detail = await updateRes.text().catch(() => '');
    console.error(`Strapi update failed: ${updateRes.status} ${updateRes.statusText} — ${detail}`);
  }
  return updateRes.ok;
}

async function countVoteInStrapiOnly(res, recipe, rating) {
  const ratingCount = (recipe.ratingCount || 0) + 1;
  const ratingTotal = withinStarRange((recipe.ratingTotal || 0) + rating, ratingCount);
  if (!(await writeTotalsToStrapi(recipe, ratingCount, ratingTotal))) {
    return res.status(502).json({ error: 'Could not save rating' });
  }
  return res.status(200).json({ success: true, ratingCount, ratingTotal, voteId: null });
}

async function postRating(req, res) {
  if (Array.isArray(req.body?.claim)) return claimRatings(req, res);

  const { slug, rating, voteId } = req.body || {};

  if (!validSlug(slug)) {
    return res.status(400).json({ error: 'A valid recipe slug is required' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be a whole number from 1 to 5' });
  }
  if (voteId !== undefined && (typeof voteId !== 'string' || !UUID.test(voteId))) {
    return res.status(400).json({ error: 'That rating can no longer be changed', code: 'change_expired' });
  }

  // Without Supabase there's no way to check a sign-in or find an earlier
  // vote, so every vote is a new, anonymous one and a change is turned away.
  if (!SUPABASE_READY && voteId !== undefined) {
    return res.status(409).json({ error: 'That rating can no longer be changed', code: 'change_expired' });
  }
  const userId = SUPABASE_READY ? await requestUserId(req) : null;
  if (userId === false) {
    return res.status(401).json({ error: 'Your sign-in has expired. Sign in again and retry.' });
  }

  const lookupRes = await fetch(
    `${STRAPI_URL}/api/recipes?filters[recipeUrlSlug][$eq]=${encodeURIComponent(slug)}&fields[0]=ratingCount&fields[1]=ratingTotal`,
    { headers: { Authorization: `Bearer ${STRAPI_TOKEN}` } },
  );
  if (!lookupRes.ok) {
    const detail = await lookupRes.text().catch(() => '');
    console.error(`Strapi lookup failed: ${lookupRes.status} ${lookupRes.statusText} — ${detail}`);
    return res.status(502).json({ error: 'Could not look up recipe' });
  }
  const lookup = await lookupRes.json();
  const recipe = lookup.data && lookup.data[0];
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  if (!SUPABASE_READY) return countVoteInStrapiOnly(res, recipe, rating);

  const source = voteSource();

  // The first vote kept here for a recipe notes down what Strapi already had,
  // so those earlier votes stay in the total. Later votes leave it alone.
  const { error: baselineError } = await supabase()
    .from('recipe_rating_baselines')
    .upsert(
      {
        source,
        recipe_slug: slug,
        rating_count: recipe.ratingCount || 0,
        rating_total: recipe.ratingTotal || 0,
      },
      { onConflict: 'source,recipe_slug', ignoreDuplicates: true },
    );
  if (baselineError && MISSING_TABLE.has(baselineError.code) && voteId === undefined) {
    console.error('Rating tables are missing (run supabase/schema.sql). Counting this vote in Strapi only.');
    return countVoteInStrapiOnly(res, recipe, rating);
  }
  if (baselineError) throw new Error(baselineError.message);

  const saved = await saveVote({ req, source, slug, rating, voteId, userId });
  if (saved.status) {
    return res.status(saved.status).json(saved.body);
  }

  const { data: totals, error: totalsError } = await supabase()
    .rpc('recipe_rating_totals', { p_source: source, p_slug: slug })
    .single();
  if (totalsError) throw new Error(totalsError.message);

  const ratingCount = totals.rating_count;
  const ratingTotal = withinStarRange(totals.rating_total, ratingCount);

  // If this write fails the vote itself is still saved, so the visitor gets a
  // yes either way. Strapi catches up the next time anyone rates this recipe.
  await writeTotalsToStrapi(recipe, ratingCount, ratingTotal);

  return res.status(200).json({ success: true, ratingCount, ratingTotal, voteId: saved.voteId });
}

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (req.method === 'POST' && fromAnotherSite(req)) return res.status(403).json({ error: 'Forbidden' });

  const config = {
    STRAPIBASEURL: STRAPI_URL,
    STRAPI_API_TOKEN: STRAPI_TOKEN,
  };
  const missing = Object.keys(config).filter((name) => !config[name]);
  if (missing.length) {
    console.error(`Missing config: ${missing.join(', ')}`);
    return res.status(500).json({ error: 'Rating service is not configured' });
  }
  // Looking up or claiming an account's votes needs Supabase. Casting a vote
  // doesn't: postRating counts it in Strapi alone when Supabase isn't set up.
  const needsSupabase = req.method === 'GET' || Array.isArray(req.body?.claim);
  if (!SUPABASE_READY && needsSupabase) {
    return res.status(503).json({ error: "Account ratings aren't available right now", code: 'unavailable' });
  }

  try {
    return req.method === 'GET' ? await getMyRating(req, res) : await postRating(req, res);
  } catch (err) {
    console.error('Rating failed:', err?.message || err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
