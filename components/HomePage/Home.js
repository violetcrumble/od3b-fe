import Link from 'next/link';
import HeroImage from '../HeroImage/HeroImage';
import RecipeListingCard from '../Cards/RecipeListingCard/RecipeListingCard.js';
import CategoryNavPills from '../CategoryNavPills/CategoryNavPills';
import AboutSection from '../AboutSection/AboutSection';
import styles from './Home.module.scss';

export default function HomePage({ recipes, thcRecipes, latestRecipe }) {
  return (
    <div className={styles['home-page']}>
      <HeroImage />

      <div className="constrained-content">
        <div className={styles['thc-grid']}>
          <div className={styles['thc-panel']}>
            <h2 className="text-brand-purple">Alcohol Alternatives</h2>
            <p className={styles['intro-text']}>
              Most THC drinks stopped shipping when the federal hemp ban took effect on December 11, 2026, so we&apos;re
              trying what&apos;s left. Start with <Link href="/blog/thc-drink-alternatives">what to drink instead</Link>{' '}
              or <Link href="/blog/kava-drinks">kava drinks</Link>, look up what&apos;s in the can with the{' '}
              <Link href="/glossary/functional-beverages">functional drinks glossary</Link>, or grab a{' '}
              <Link href="/discounts">discount code</Link>. Our{' '}
              <Link href="/thc-drinks/recipes">THC cocktail recipes</Link> are all still here.
            </p>
            <div className={styles['thc-recipe-cards']}>
              {thcRecipes.map((recipe, index) => (
                <Link
                  className="listing-card"
                  key={recipe.recipeUrlSlug}
                  href={`/cocktail-recipes/${recipe.recipeUrlSlug}`}
                >
                  <RecipeListingCard
                    recipe={recipe}
                    priority={index === 0}
                    sizes="(max-width: 599px) 90vw, (max-width: 899px) 45vw, (max-width: 1599px) 30vw, 460px"
                  />
                </Link>
              ))}
            </div>
          </div>

          {latestRecipe && (
            <div className={styles['latest-recipe-panel']}>
              <h2 className="text-brand-teal">Latest Recipe</h2>
              <Link className="listing-card" href={`/cocktail-recipes/${latestRecipe.recipeUrlSlug}`}>
                <RecipeListingCard
                  recipe={latestRecipe}
                  sizes="(max-width: 899px) 85vw, (max-width: 1599px) 25vw, 410px"
                />
              </Link>
              <div className={styles['centered-cta']}>
                <Link href="/cocktail-recipes">
                  <button>View All Recipes</button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="constrained-content">
        <div className={styles['browse-about-grid']}>
          <div className={styles['browse-panel']}>
            <h2 className="text-brand-teal">Browse Cocktails by Spirit</h2>
            <CategoryNavPills />
          </div>
          <AboutSection />
        </div>
      </div>
    </div>
  );
}
