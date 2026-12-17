import Image from 'next/image';
import Link from 'next/link';
import styles from './RecipeStrip.module.scss';

export default function RecipeStrip({ slugs, recipes }) {
  const cards = (slugs || []).map((slug) => recipes?.find((recipe) => recipe.recipeUrlSlug === slug)).filter(Boolean);
  if (!cards.length) return null;

  return (
    <ul className={styles.strip}>
      {cards.map((recipe) => (
        <li key={recipe.recipeUrlSlug}>
          <Link href={`/cocktail-recipes/${recipe.recipeUrlSlug}`} className={styles.card}>
            <span className={styles.photo}>
              {recipe.PhotoMain?.[0]?.url && (
                <Image alt="" fill sizes="(max-width: 767px) 45vw, 200px" src={recipe.PhotoMain[0].url} />
              )}
            </span>
            <span className={styles.title}>{recipe.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
