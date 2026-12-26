import Image from 'next/image';
import Link from 'next/link';
import { DEFAULT_RECIPE_PHOTO, hasPhoto } from '../../../utils/recipePhoto';
import FavoriteButton from '../../FavoriteButton/FavoriteButton';
import styles from './BarRecipes.module.scss';

const SIZES = '(max-width: 899px) 88px, (max-width: 1599px) 20vw, 300px';

export default function BarRecipeCard({ recipe, note, ready }) {
  return (
    <li className={styles.card}>
      <Link className={styles['card-link']} href={`/cocktail-recipes/${recipe.recipeUrlSlug}`}>
        <span className={styles.thumb}>
          {hasPhoto(recipe) ? (
            <Image src={recipe.PhotoMain[0].url} alt="" fill sizes={SIZES} />
          ) : (
            <Image src={DEFAULT_RECIPE_PHOTO} alt="" fill sizes={SIZES} unoptimized />
          )}
        </span>
        <span className={styles['card-text']}>
          <strong>{recipe.title}</strong>
          <span className={ready ? styles['note-ready'] : styles['note-needs']}>{note}</span>
        </span>
      </Link>
      <FavoriteButton compact className={styles['card-heart']} slug={recipe.recipeUrlSlug} title={recipe.title} />
    </li>
  );
}
