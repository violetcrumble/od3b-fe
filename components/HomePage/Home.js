import Link from 'next/link';
import HeroImage from '../HeroImage/HeroImage';
import RecipeListingCard from '../Cards/RecipeListingCard/RecipeListingCard.js';
import CategoryNavPills from '../CategoryNavPills/CategoryNavPills';
import AboutSection from '../AboutSection/AboutSection';
import Band from '../Shop/Band';
import { accountsEnabled } from '../../utils/accountStore';
import styles from './Home.module.scss';

export default function HomePage({ alternativeRecipes, popularRecipes = [], latestRecipe }) {
  const showRecipeBand = latestRecipe || popularRecipes.length > 0;

  return (
    <div className={styles['home-page']}>
      <HeroImage />

      {showRecipeBand && (
        <Band variant="night">
          <div className={styles['recipe-band']}>
            {latestRecipe && (
              <div className={styles['latest-recipe']}>
                <h2>Latest Recipe</h2>
                <RecipeListingCard
                  recipe={latestRecipe}
                  sizes="(max-width: 899px) 90vw, (max-width: 1599px) 30vw, 460px"
                />
                <Link href="/cocktail-recipes" className={`button-secondary ${styles['band-button']}`}>
                  View All Recipes
                </Link>
              </div>
            )}

            {popularRecipes.length > 0 && (
              <div className={styles['popular-recipes']}>
                <h2>Popular right now</h2>
                <div className={styles['popular-cards']}>
                  {popularRecipes.map((recipe) => (
                    <RecipeListingCard
                      key={recipe.recipeUrlSlug}
                      recipe={recipe}
                      sizes="(max-width: 899px) 45vw, (max-width: 1599px) 30vw, 460px"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </Band>
      )}

      <div className="constrained-content">
        <div className={styles.doors}>
          {accountsEnabled && (
            <div className={`${styles.door} ${styles['door-bar']}`}>
              <h2>What can you make tonight?</h2>
              <p>
                Tell My Bar what bottles you have and it shows you every recipe you can make with them. It&apos;s free.
              </p>
              <Link href="/account/my-bar" className="button-secondary">
                Open My Bar
              </Link>
            </div>
          )}
          <div className={styles.door}>
            <h2 className="text-brand-purple">New to making cocktails?</h2>
            <p>
              Start with the gear you need and nothing you don&apos;t, then pick a drink by the bottle you already own.
            </p>
            <Link href="/home-bar-supplies" className="button-primary">
              Start Here
            </Link>
          </div>
        </div>

        <div className={styles['browse-about-grid']}>
          <div className={styles['browse-panel']}>
            <h2 className="text-brand-teal">Browse Cocktails by Spirit</h2>
            <CategoryNavPills />
          </div>
          <AboutSection />
        </div>

        <div className={styles['alternatives-panel']}>
          <h2 className="text-brand-purple">Not drinking, or cutting back?</h2>
          <p className={styles['intro-text']}>
            Here&apos;s what I&apos;m mixing instead. Try <Link href="/blog/kava-drinks">kava drinks</Link>,{' '}
            <Link href="/cocktail-recipes/category/alcohol-free">alcohol-free cocktails</Link>, or look up what&apos;s
            in the can with the <Link href="/glossary/functional-beverages">functional drinks glossary</Link>. If you
            came for THC drinks, start with <Link href="/blog/thc-drink-alternatives">what I&apos;d try now</Link>; the{' '}
            <Link href="/thc-drinks/recipes">THC cocktail recipes</Link> are all still here.
          </p>
          <div className={styles['alternative-cards']}>
            {alternativeRecipes.map((recipe) => (
              <RecipeListingCard
                key={recipe.recipeUrlSlug}
                recipe={recipe}
                sizes="(max-width: 599px) 90vw, (max-width: 1599px) 30vw, 460px"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
