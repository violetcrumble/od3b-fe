import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Deletes the signed-in person's account. Their favorites and bar rows go with
// it (on delete cascade in supabase/schema.sql).
//
// The browser can't delete a login by itself, so this is the one place the
// service role key is used. It never leaves the server. The only account this
// route will delete is the one the caller's own sign-in token belongs to:
// there's no user id in the request to tamper with.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    console.error(
      `Missing config: NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL ? 'set' : 'MISSING'}, SUPABASE_SERVICE_ROLE_KEY=${SERVICE_ROLE_KEY ? 'set' : 'MISSING'}`,
    );
    return res.status(500).json({ error: 'Account deletion is not configured' });
  }

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) {
    return res.status(401).json({ error: 'Sign in first' });
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    // Supabase checks the token and says whose it is.
    const { data, error: userError } = await admin.auth.getUser(token);
    if (userError || !data?.user) {
      return res.status(401).json({ error: 'Your sign-in has expired. Sign in again and retry.' });
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(data.user.id);
    if (deleteError) {
      console.error('Account delete failed:', deleteError.message);
      return res.status(502).json({ error: "We couldn't delete your account. Please try again." });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Account delete error:', error);
    return res.status(502).json({ error: "We couldn't delete your account. Please try again." });
  }
}
