import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import trackEvent from '../../utils/analytics';
import styles from './RecipeRating.module.scss';

const GRACE_MS = 8000; // window to change a just-submitted rating (misclick insurance)

// A past visit's vote, read from localStorage. The server (and the first
// browser pass) see 0, so the built page and the browser agree; the stored
// vote shows up right after hydration.
const subscribe = () => () => {};
const noStoredRating = () => 0;
function readStoredRating(slug) {
  const stored = parseInt(window.localStorage.getItem(`recipe-rating-${slug}`), 10);
  return stored >= 1 && stored <= 5 ? stored : 0;
}

export default function RecipeRating({ slug, initialCount, initialTotal }) {
  const [count, setCount] = useState(initialCount || 0);
  const [total, setTotal] = useState(initialTotal || 0);
  const [hovered, setHovered] = useState(0);
  const [sessionRating, setMyRating] = useState(0);
  const [sessionStatus, setStatus] = useState('idle'); // idle | loading | grace | locked | already | error
  const graceTimer = useRef(null);
  // Sent back to /api/rate to change a vote inside the grace window. The server
  // signs it, so it's the server's record of what this visitor just voted.
  const changeToken = useRef(null);

  useEffect(() => () => clearTimeout(graceTimer.current), []);

  // 'rated' restores a past visit's vote so the widget doesn't pretend the
  // visitor never rated. It only applies until they do something this visit.
  const storedRating = useSyncExternalStore(subscribe, () => readStoredRating(slug), noStoredRating);
  const myRating = sessionRating || storedRating;
  const status = sessionStatus === 'idle' && storedRating ? 'rated' : sessionStatus;

  const average = count > 0 ? total / count : 0;

  async function rate(value) {
    if (status === 'loading' || status === 'locked') return;
    if (status === 'grace' && value === myRating) return;

    const storageKey = `recipe-rating-${slug}`;
    const isChange = status === 'grace';

    if (!isChange && typeof window !== 'undefined' && window.localStorage.getItem(storageKey)) {
      setStatus('already');
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch('/api/rate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ slug, rating: value, ...(isChange && { changeToken: changeToken.current }) }),
      });
      if (!res.ok) {
        setStatus(isChange ? 'grace' : 'error');
        return;
      }
      const data = await res.json();
      changeToken.current = data.changeToken;
      setCount(data.ratingCount);
      setTotal(data.ratingTotal);
      setMyRating(value);
      window.localStorage.setItem(storageKey, String(value));
      setStatus('grace');
      // is_change separates corrections made inside the grace window from
      // first-time votes, so neither inflates the other.
      trackEvent('recipe_rating', { recipe_slug: slug, rating: value, is_change: isChange });
      clearTimeout(graceTimer.current);
      graceTimer.current = setTimeout(() => setStatus('locked'), GRACE_MS);
    } catch {
      setStatus(isChange ? 'grace' : 'error');
    }
  }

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

      <span className={styles.summary}>
        {status === 'grace' && 'Thanks for rating! Tap a different star to change it.'}
        {status === 'locked' && 'Thanks for rating!'}
        {status === 'already' && 'You already rated this recipe.'}
        {status === 'rated' && `You rated this recipe ${myRating} star${myRating === 1 ? '' : 's'}.`}
        {status === 'error' && 'Something went wrong. Please try again.'}
        {(status === 'idle' || status === 'loading') &&
          (count > 0
            ? `${average.toFixed(1)} (${count} rating${count === 1 ? '' : 's'}). Tap a star to rate`
            : 'Be the first to rate this recipe')}
      </span>
    </div>
  );
}
