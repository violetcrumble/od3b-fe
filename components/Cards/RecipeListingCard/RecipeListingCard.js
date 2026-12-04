import Image from 'next/image';
import styles from './RecipeListingCard.module.scss';

export default function RecipeListingCard(props) {
  const sizes = props.sizes || '(max-width: 599px) 83vw, (max-width: 899px) 39vw, (max-width: 1599px) 24vw, 378px';

  return (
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
      </div>
    </div>
  );
}
