import Image from 'next/image';
import Link from 'next/link';
import FavoriteButton from '../../FavoriteButton/FavoriteButton';
import styles from './RecipeListingCard.module.scss';

// The card carries its own link so the heart can sit beside it: a button can't
// go inside a link. The outer element keeps the global `listing-card` class the
// listing grids size their items by.
export default function RecipeListingCard(props) {
  const sizes = props.sizes || '(max-width: 599px) 83vw, (max-width: 899px) 39vw, (max-width: 1599px) 24vw, 378px';

  return (
    <div className={`listing-card ${styles.wrapper}`}>
      <Link className={styles.link} href={`/cocktail-recipes/${props.recipe.recipeUrlSlug}`}>
        <div className={styles['recipe-listing-card']}>
          {props.recipe.PhotoMain?.[0]?.url ? (
            <div className="imageWrapper">
              <Image
                src={props.recipe.PhotoMain[0].url}
                alt={`${props.recipe.title} Cocktail Recipe`}
                fill
                sizes={sizes}
                priority={props.priority}
                fetchPriority={props.priority ? 'high' : undefined}
              />
            </div>
          ) : (
            <div className="no-pic">
              <Image src="/pic-not-available.gif" alt="Image not Available" fill sizes={sizes} unoptimized />
            </div>
          )}

          <div className={styles.recipeInfo}>
            <h3>{props.recipe.title}</h3>
            {props.note && <p className={styles.note}>{props.note}</p>}
            {/* The person's own stars, on the account home's "Your top rated" row. */}
            {props.myRating > 0 && (
              <p
                className={styles['my-rating']}
                role="img"
                aria-label={`You rated this ${props.myRating} star${props.myRating === 1 ? '' : 's'}`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={star <= props.myRating ? styles.filled : undefined} aria-hidden="true">
                    ★
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </Link>
      <FavoriteButton compact className={styles.heart} slug={props.recipe.recipeUrlSlug} title={props.recipe.title} />
    </div>
  );
}
