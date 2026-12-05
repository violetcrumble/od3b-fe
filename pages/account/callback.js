import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import ContentWrapper from '../../components/ContentWrapper.js';
import trackEvent from '../../utils/analytics';
import safeNextPath from '../../utils/safeNextPath';
import { completeSignIn, openSignIn, takeSignInOrigin } from '../../utils/accountStore';

const EXPIRED_MESSAGE = "That sign-in link has expired or was already used. Ask for a new one and you'll be right in.";
const FAILED_MESSAGE = "We couldn't finish signing you in. Please try again.";

// Where the email link and Google send people back to. Supabase reads the
// session out of the URL, then the visitor goes back to the page they started
// on (the ?next= value).
export default function AccountCallback() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [detail, setDetail] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    // Read the URL before Supabase tidies the hash away.
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    const arrivedFromSignIn = hash.has('access_token');
    const next = safeNextPath(query.get('next'));
    // When sign-in fails, Supabase or Google says why in the URL. Keep it so
    // the page can show the real reason under the friendly message.
    let reason = hash.get('error_description') || query.get('error_description') || '';
    try {
      // Supabase sometimes encodes the description twice ("code%3A ...").
      reason = decodeURIComponent(reason);
    } catch {
      // Not encoded a second time: use it as it is.
    }
    const reasonCode = hash.get('error_code') || query.get('error_code') || hash.get('error') || query.get('error');
    let failureDetail = '';
    if (reason || reasonCode) failureDetail = [reason, reasonCode && `(${reasonCode})`].filter(Boolean).join(' ');
    else if (!arrivedFromSignIn) failureDetail = 'No sign-in details were in the link that opened this page.';

    completeSignIn()
      .then((user) => {
        if (!user) {
          // Only an email link can expire. Anything else (a Google hiccup, a
          // setup problem) gets the plain message.
          setError(reasonCode === 'otp_expired' || !reasonCode ? EXPIRED_MESSAGE : FAILED_MESSAGE);
          setDetail(failureDetail);
          return;
        }
        // Only a fresh arrival counts, not someone reloading this page.
        if (arrivedFromSignIn) {
          // A new account is one whose email was confirmed just now. created_at
          // won't do: for an email link it's when the link was asked for, which
          // can be long before it's clicked.
          const confirmedAt = Date.parse(user.email_confirmed_at || user.created_at);
          const isNewAccount = Date.now() - confirmedAt < 5 * 60 * 1000;
          // What prompted the sign-in and the page it started on, when it
          // started in this browser.
          const origin = takeSignInOrigin();
          trackEvent(isNewAccount ? 'sign_up' : 'login', {
            method: user.app_metadata?.provider || 'email',
            sign_in_trigger: origin.trigger,
            start_path: origin.path,
          });
        }
        router.replace(next);
      })
      .catch(() => setError("We couldn't reach the sign-in service. Please try again in a minute."));
  }, [router]);

  return (
    <ContentWrapper>
      <Head>
        <title>Signing in - Cocktail Underground</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="constrained-content">
        {error ? (
          <>
            <h1 className="text-brand-purple">Sign-in didn&apos;t go through</h1>
            <p role="alert">{error}</p>
            {detail && (
              <p>
                <small>Details: {detail}</small>
              </p>
            )}
            <button type="button" onClick={() => openSignIn({ trigger: 'retry' })}>
              Try again
            </button>
          </>
        ) : (
          <>
            <h1 className="text-brand-purple">Signing you in...</h1>
            <p role="status">One moment.</p>
          </>
        )}
      </div>
    </ContentWrapper>
  );
}
