import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import trackEvent from '../../utils/analytics';
import { loadMyRating, rateRecipe, useAccount } from '../../utils/accountStore';
import styles from './RecipeRating.module.scss';

const GRACE_MS = 8000; // window for a signed-out visitor to change a just-submitted rating (misclick insurance)

// A signed-out visitor's vote from a past visit, read from localStorage. The
// server (and the first browser pass) see 0, so the built page and the browser
// agree; the stored vote shows up right after hydration.
const subscribe = () => () => {};
const noStoredRating = () => 0;
function readStoredRating(slug) {
  try {
    const stored = parseInt(window.localStorage.getItem(`recipe-rating-${slug}`), 10);
    return stored >= 1 && stored <= 5 ? stored : 0;
  } catch {
    // Private mode or storage blocked.
    return 0;
  }
}

// The vote's id is kept too. If this visitor signs in later, it's what lets
// the vote be moved onto their account (claimStoredRatings in utils/accountStore).
function storeRating(slug, value, id) {
  try {
    window.localStorage.setItem(`recipe-rating-${slug}`, String(value));
    if (id) window.localStorage.setItem(`recipe-vote-id-${slug}`, id);
  } catch {
    // Storage blocked: the server still remembers the vote for today.
  }
}

// Two ways to rate, both through /api/rate:
// - Signed in: the vote is saved to the account. The stars show it on any
//   device and it can be changed any time.
// - Signed out: one vote, with a few seconds to fix a misclick, remembered in
//   this browser.
export default function RecipeRating({ slug, initialCount, initialTotal }) {
  const [count, setCount] = useState(initialCount || 0);
  const [total, setTotal] = useState(initialTotal || 0);
  const [hovered, setHovered] = useState(0);
  const [sessionRating, setMyRating] = useState(0);
  const [sessionStatus, setStatus] = useState('idle'); // idle | loading | grace | locked | already | limit | error
  const graceTimer = useRef(null);
  // Sent back to /api/rate to change a signed-out vote inside the grace window.
  const voteId = useRef(null);

  useEffect(() => () => clearTimeout(graceTimer.current), []);

  const account = useAccount();
  const signedIn = account.status === 'signedIn';
  const accountRating = signedIn ? account.ratings[slug] || 0 : 0;
  useEffect(() => {
    if (signedIn) loadMyRating(slug);
  }, [signedIn, slug]);

  // 'rated' restores a past visit's vote so the widget doesn't pretend the
  // visitor never rated. It only applies until they do something this visit.
  const storedRating = useSyncExternalStore(subscribe, () => readStoredRating(slug), noStoredRating);

  let myRating;
  let status;
  if (signedIn && account.claimingRatings && storedRating && !accountRating) {
    // Just signed in, and this browser rated this recipe while signed out. That
    // vote is being moved onto the account. Until it has been, show it and hold
    // the stars, or a tap now would be saved as a second vote from one person.
    myRating = storedRating;
    status = 'loading';
  } else if (signedIn) {
    myRating = accountRating;
    // 'mine': their saved rating is showing and the stars stay live.
    if (sessionStatus === 'loading' || sessionStatus === 'error' || sessionStatus === 'locked') status = sessionStatus;
    else status = accountRating ? 'mine' : 'idle';
  } else {
    myRating = sessionRating || storedRating;
    status = sessionStatus === 'idle' && storedRating ? 'rated' : sessionStatus;
  }

  const average = count > 0 ? total / count : 0;

  async function rateSignedIn(value) {
    if (value === myRating) return;
    const isChange = Boolean(myRating);
    setStatus('loading');
    const { ok, body } = await rateRecipe(slug, value);
    if (!ok) {
      setStatus('error');
      return;
    }
    setCount(body.ratingCount);
    setTotal(body.ratingTotal);
    // No voteId means the vote was only added to the recipe's total (see
    // countVoteInStrapiOnly in pages/api/rate.js), so it can't be changed.
    setStatus(body.voteId ? 'idle' : 'locked');
    trackEvent('recipe_rating', { recipe_slug: slug, rating: value, is_change: isChange, signed_in: true });
  }

  async function rateSignedOut(value) {
    if (status === 'locked') return;
    if (status === 'grace' && value === myRating) return;

    const isChange = status === 'grace';
    if (!isChange && readStoredRating(slug)) {
      setStatus('already');
      return;
    }

    setStatus('loading');
    const { ok, body } = await rateRecipe(slug, value, isChange ? voteId.current : undefined);
    if (!ok) {
      // 'already' and 'limit' are the server saying no on purpose.
      if (isChange) setStatus('grace');
      else setStatus(body.code === 'already' || body.code === 'limit' ? body.code : 'error');
      return;
    }
    voteId.current = body.voteId;
    setCount(body.ratingCount);
    setTotal(body.ratingTotal);
    setMyRating(value);
    storeRating(slug, value, body.voteId);
    if (!body.voteId) {
      setStatus('locked');
      trackEvent('recipe_rating', { recipe_slug: slug, rating: value, is_change: false, signed_in: false });
      return;
    }
    setStatus('grace');
    // is_change separates corrections made inside the grace window from
    // first-time votes, so neither inflates the other.
    trackEvent('recipe_rating', { recipe_slug: slug, rating: value, is_change: isChange, signed_in: false });
    clearTimeout(graceTimer.current);
    graceTimer.current = setTimeout(() => setStatus('locked'), GRACE_MS);
  }

  function rate(value) {
    if (status === 'loading') return;
    if (signedIn) rateSignedIn(value);
    else rateSignedOut(value);
  }

  const starCount = `${myRating} star${myRating === 1 ? '' : 's'}`;

  return (
    <div className={styles['recipe-rating']}>
      <div className={styles.stars} role="group" aria-label="Rate this recipe">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={`${styles.star} ${
              value <= (hovered || myRating)
                ? styles.filled
                : !hovered && !myRating && value <= Math.round(average)
                  ? styles['filled-average']
                  : ''
            }`}
            onClick={() => rate(value)}
            onMouseEnter={() => setHovered(value)}
            onMouseLeave={() => setHovered(0)}
            disabled={status === 'loading' || status === 'locked' || status === 'rated'}
            aria-label={`Rate ${value} star${value === 1 ? '' : 's'}`}
          >
            ★
          </button>
        ))}
      </div>

      <span className={styles.summary} role="status">
        {status === 'grace' && 'Thanks for rating! Tap a different star to change it.'}
        {status === 'locked' && 'Thanks for rating!'}
        {status === 'already' && 'You already rated this recipe.'}
        {status === 'limit' && "That's a lot of ratings for one day. Try again tomorrow."}
        {status === 'rated' && `You rated this recipe ${starCount}.`}
        {status === 'mine' && `You rated this recipe ${starCount}. Tap a different star to change it.`}
        {status === 'error' && 'Something went wrong. Please try again.'}
        {(status === 'idle' || status === 'loading') &&
          (count > 0
            ? `${average.toFixed(1)} (${count} rating${count === 1 ? '' : 's'}). Tap a star to rate`
            : 'Be the first to rate this recipe')}
      </span>
    </div>
  );
}
