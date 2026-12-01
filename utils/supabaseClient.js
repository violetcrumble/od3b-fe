import { createClient } from '@supabase/supabase-js';

// Only ever loaded through the dynamic import in accountStore.js, so visitors
// who never sign in don't download the Supabase library.
//
// The anon key is meant to be public: row level security in supabase/schema.sql
// is what keeps each person's rows private.
export default function createBrowserClient(storageKey) {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: {
      storageKey,
      persistSession: true,
      autoRefreshToken: true,
      // Picks the session out of the URL when the email link or Google sends
      // the visitor back to /account/callback.
      detectSessionInUrl: true,
      // Implicit flow on purpose: an email link opened on a different device or
      // in a mail app's own browser still signs in. PKCE would need the link
      // opened in the same browser that asked for it.
      flowType: 'implicit',
    },
  });
}
