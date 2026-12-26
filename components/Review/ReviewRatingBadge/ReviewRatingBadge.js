import styles from './ReviewRatingBadge.module.scss';

function starFill(rating, position) {
  const nearestHalf = Math.round(rating * 2) / 2;
  if (nearestHalf >= position) return styles.filled;
  if (nearestHalf >= position - 0.5) return styles.half;
  return '';
}

export default function ReviewRatingBadge({ rating }) {
  const displayRating = rating % 1 === 0 ? rating : rating.toFixed(1);

  return (
    <div className={styles['rating-badge']} role="img" aria-label={`Rated ${displayRating} out of 5`}>
      <div className={styles.stars}>
        {[1, 2, 3, 4, 5].map((value) => (
          <span key={value} className={`${styles.star} ${starFill(rating, value)}`}>
            ★
          </span>
        ))}
      </div>
      <span className={styles.score}>{displayRating} / 5</span>
    </div>
  );
}
