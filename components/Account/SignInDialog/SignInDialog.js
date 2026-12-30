import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import trackEvent from '../../../utils/analytics';
import {
  closeSignIn,
  signInCodeEnabled,
  signInWithCode,
  signInWithEmail,
  signInWithGoogle,
  useAccount,
} from '../../../utils/accountStore';
import useScrollLock from '../../../utils/useScrollLock';
import styles from './SignInDialog.module.scss';

// One copy lives in _app.js. Anything on the site opens it with openSignIn()
// from utils/accountStore. It's a native <dialog>, which brings the focus
// trap, Escape to close and the dimmed backdrop for free.
export default function SignInDialog() {
  const { signInOpen } = useAccount();
  const dialogRef = useRef(null);
  useScrollLock(signInOpen);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (signInOpen && !dialog.open) dialog.showModal();
    if (!signInOpen && dialog.open) dialog.close();
  }, [signInOpen]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="sign-in-heading"
      onClose={closeSignIn}
      // A click that lands on the dialog element itself is a click on the backdrop.
      onClick={(event) => {
        if (event.target === dialogRef.current) closeSignIn();
      }}
    >
      {/* Remounts each time it opens, so the form starts fresh. */}
      {signInOpen && <SignInForm />}
    </dialog>
  );
}

function SignInForm() {
  const [email, setEmail] = useState('');
  const [newsletter, setNewsletter] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | google
  const [errorMessage, setErrorMessage] = useState('');
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const busy = status === 'sending' || status === 'google';

  async function handleGoogle() {
    setStatus('google');
    setErrorMessage('');
    const error = await signInWithGoogle();
    if (error) {
      setStatus('idle');
      setErrorMessage(error);
    }
  }

  async function handleEmail(event) {
    event.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    const error = await signInWithEmail(email);
    if (error) {
      setStatus('idle');
      setErrorMessage(error);
      return;
    }
    setStatus('sent');

    if (newsletter) {
      // Same route the footer form uses. A failure here shouldn't get in the
      // way of signing in, so it's only tracked.
      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      })
        .then((res) => {
          if (res.ok) trackEvent('newsletter_signup', { page_path: window.location.pathname });
        })
        .catch(() => {});
    }
  }

  async function handleCode(event) {
    event.preventDefault();
    setChecking(true);
    setErrorMessage('');
    const error = await signInWithCode(email, code);
    setChecking(false);
    if (error) setErrorMessage(error);
  }

  return (
    <div className={styles.content}>
      <button type="button" className={styles.close} aria-label="Close" onClick={closeSignIn}>
        ×
      </button>

      <h2 id="sign-in-heading" className="text-brand-purple">
        {status === 'sent' ? 'Check your inbox' : 'Sign in or create a free account'}
      </h2>

      {status === 'sent' ? (
        <>
          <p className={styles.sent} role="status">
            We sent a sign-in link to <strong>{email}</strong>. It can take a minute to arrive, and it&apos;s worth a
            look in spam if it doesn&apos;t.
          </p>
          <p className={styles['sent-note']}>
            Open the link on this device, in this browser. Mail apps like Gmail often open links in their own browser,
            and you&apos;d end up signed in there, not here.{' '}
            {signInCodeEnabled
              ? 'If that happens, type the code from the email below.'
              : 'If that happens, copy the link from the email and paste it into this browser.'}
          </p>
          {signInCodeEnabled && (
            <form onSubmit={handleCode} className={styles.form}>
              <label htmlFor="sign-in-code">Code from the email</label>
              <input
                id="sign-in-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6,10}"
                maxLength={10}
                required
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                disabled={checking}
              />
              <button type="submit" disabled={checking}>
                {checking ? 'Checking...' : 'Sign in with the code'}
              </button>
            </form>
          )}
          {errorMessage && (
            <p className={styles.error} role="alert">
              {errorMessage}
            </p>
          )}
          <button
            type="button"
            className={styles.back}
            onClick={() => {
              setStatus('idle');
              setCode('');
              setErrorMessage('');
            }}
          >
            Use a different email
          </button>
        </>
      ) : (
        <>
          <p>
            It&apos;s free, and the same form does both. Save your favorite recipes, keep your bar, use it on your
            phone, and share it.
          </p>

          <button type="button" className={styles.google} onClick={handleGoogle} disabled={busy}>
            <GoogleLogo />
            {status === 'google' ? 'Opening Google...' : 'Continue with Google'}
          </button>

          <div className={styles.divider}>or</div>

          <form onSubmit={handleEmail} className={styles.form}>
            <label htmlFor="sign-in-email">Email address</label>
            <input
              id="sign-in-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={busy}
            />
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={newsletter}
                onChange={(event) => setNewsletter(event.target.checked)}
                disabled={busy}
              />
              Also send me the newsletter (every two weeks)
            </label>
            <button type="submit" disabled={busy}>
              {status === 'sending' ? 'Sending...' : 'Email me a sign-in link'}
            </button>
          </form>

          {errorMessage && (
            <p className={styles.error} role="alert">
              {errorMessage}
            </p>
          )}

          <p className={styles['fine-print']}>
            By signing in you confirm you&apos;re 21 or older.{' '}
            <Link href="/privacy" onClick={closeSignIn}>
              How we handle your data
            </Link>
          </p>
        </>
      )}
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18z"
      />
      <path fill="#FBBC05" d="M3.96 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3-2.33z" />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.59C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z"
      />
    </svg>
  );
}
