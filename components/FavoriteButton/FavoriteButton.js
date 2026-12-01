import { accountsEnabled, toggleFavorite, useAccount } from '../../utils/accountStore';
import styles from './FavoriteButton.module.scss';

// The heart on a recipe page. Signed out, a tap opens sign-in and the recipe is
// saved once they're in (see toggleFavorite in utils/accountStore).
export default function FavoriteButton({ slug }) {
  const { favorites } = useAccount();
  if (!accountsEnabled) return null;

  const saved = Boolean(favorites?.includes(slug));

  return (
    <button
      type="button"
      className={styles['favorite-button']}
      aria-pressed={saved}
      aria-label={saved ? 'Saved to your favorites. Tap to remove.' : 'Save to your favorites'}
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
      {saved ? 'saved' : 'save'}
    </button>
  );
}
