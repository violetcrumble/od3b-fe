import Image from 'next/image';
import Link from 'next/link';
import Band from '../Shop/Band';
import styles from './RecipeBand.module.scss';

export default function RecipeBand({ id, heading, text, recipes, moreHref, moreLabel, variant = 'night' }) {
  if (!recipes?.length) return null;

  return (
    <Band id={id} variant={variant}>
      <h2>{heading}</h2>
      {text && <p>{text}</p>}

      <ul className={styles.recipes}>
        {recipes.map((recipe) => (
          <li key={recipe.recipeUrlSlug}>
            <Link href={`/cocktail-recipes/${recipe.recipeUrlSlug}`} className={styles.recipe}>
              <span className={styles.photo}>
                {recipe.PhotoMain?.[0]?.url && (
                  <Image alt="" fill sizes="(max-width: 767px) 45vw, 30vw" src={recipe.PhotoMain[0].url} />
                )}
              </span>
              <span className={styles.title}>{recipe.title}</span>
            </Link>
          </li>
        ))}
      </ul>

      {moreHref && (
        <p className={styles.more}>
          <Link href={moreHref}>{moreLabel}</Link>
        </p>
      )}
    </Band>
  );
}
