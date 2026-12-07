import { accountsEnabled, toggleFavorite, useAccount } from '../../utils/accountStore';
import styles from './FavoriteButton.module.scss';

// The heart on a recipe page and, with `compact`, on recipe cards. Signed out, a
// tap opens sign-in and the recipe is saved once they're in (see toggleFavorite
// in utils/accountStore).
export default function FavoriteButton({ slug, compact = false, title, className }) {
  const { favorites } = useAccount();
  if (!accountsEnabled) return null;

  const saved = Boolean(favorites?.includes(slug));

  // A page of cards has many hearts, so the compact label names its recipe.
  let label = saved ? 'Saved to your favorites. Tap to remove.' : 'Save to your favorites';
  if (compact && title) {
    label = saved ? `Remove ${title} from your favorites` : `Save ${title} to your favorites`;
  }

  const classes = [compact ? styles['favorite-heart'] : styles['favorite-button'], className].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      aria-pressed={saved}
      aria-label={label}
      onClick={() => toggleFavorite(slug)}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"
          fill={saved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (saved ? 'saved' : 'save')}
    </button>
  );
}
