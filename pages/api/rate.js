import { createHmac } from 'crypto';
import { createClient } from '@supabase/supabase-js';

const STRAPI_URL = process.env.STRAPIBASEURL;
const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Recipe star ratings.
//
// Every vote is a row in Supabase (supabase/schema.sql). After each one the
// recipe is recounted from those rows and the result is written to Strapi,
// which is where the recipe page and its structured data read it from. Strapi
// gets the whole total each time, never "add one", so if two votes land
// together and one write is lost, the next vote puts it right.
//
// Signed in: one vote per recipe per account, changeable any time.
// Signed out: one vote per recipe per visitor per day, changeable for a few
// minutes with the id this route hands back, and a daily cap across recipes.

const SIGNED_OUT_DAILY_LIMIT = 30;
// The widget lets a signed-out visitor change a vote for 8 seconds. The extra
// is slack for a slow connection.
const SIGNED_OUT_CHANGE_WINDOW_MS = 10 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

// GET /api/rate?slug=... : the signed-in person's own vote on a recipe.
async function getMyRating(req, res) {
  const { slug } = req.query;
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

async function postRating(req, res) {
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

  const userId = await requestUserId(req);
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
  // Every vote is 1 to 5 stars, so the total can't be under 1 per vote or over
  // 5 per vote. It never should be; this is a last guard on what Strapi shows.
  const ratingTotal = Math.min(Math.max(totals.rating_total, ratingCount), ratingCount * 5);

  const updateRes = await fetch(`${STRAPI_URL}/api/recipes/${recipe.documentId}`, {
    method: 'PUT',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${STRAPI_TOKEN}`,
    },
    body: JSON.stringify({ data: { ratingCount, ratingTotal } }),
  });
  if (!updateRes.ok) {
    // The vote itself is saved, so the visitor still gets a yes. Strapi
    // catches up the next time anyone rates this recipe.
    const detail = await updateRes.text().catch(() => '');
    console.error(`Strapi update failed: ${updateRes.status} ${updateRes.statusText} — ${detail}`);
  }

  return res.status(200).json({ success: true, ratingCount, ratingTotal, voteId: saved.voteId });
}

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const config = {
    STRAPIBASEURL: STRAPI_URL,
    STRAPI_API_TOKEN: STRAPI_TOKEN,
    NEXT_PUBLIC_SUPABASE_URL: SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: SERVICE_ROLE_KEY,
  };
  const missing = Object.keys(config).filter((name) => !config[name]);
  if (missing.length) {
    console.error(`Missing config: ${missing.join(', ')}`);
    return res.status(500).json({ error: 'Rating service is not configured' });
  }

  try {
    return req.method === 'GET' ? await getMyRating(req, res) : await postRating(req, res);
  } catch (err) {
    console.error('Rating failed:', err?.message || err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
