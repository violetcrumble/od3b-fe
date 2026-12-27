import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import BottleShelf from '../../components/Account/Bottles/BottleShelf';
import Band from '../../components/Shop/Band';
import { GET_ALL_RECIPE_BAR_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import matchRecipesToBar, { photosFirst } from '../../utils/matchRecipesToBar';
import { recipesWithBarNeeds } from '../../utils/recipeBarNeeds';
import groupBarItems from '../../utils/barItems';
import loadBarItems from '../../utils/loadBarItems';
import { groupProducts, shelfKeys, splitBarGroups } from '../../utils/barShelf';
import {
  accountsEnabled,
  loadRatedRecipes,
  openSignIn,
  reloadBottles,
  reloadFavorites,
  useAccount,
} from '../../utils/accountStore';
import styles from '../../styles/pages/AccountHome.module.scss';

// How many recipe cards each section previews before linking to its full page.
const PREVIEW_COUNT = 3;

// The account home: where signing in from the header lands. Prebuilt with the
// bar checklist and every recipe's title, slug, photo and the bottles it needs; this person's favorites and bar come
// from Supabase in the browser.
export async function getStaticProps() {
  const [{ recipes }, barItems] = await Promise.all([strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES), loadBarItems()]);

  return {
    props: {
      barGroups: groupBarItems(barItems),
      recipes: recipesWithBarNeeds(recipes, barItems),
    },
  };
}

// The page is laid out like Articles and Shop: the title on the page
// background, then dark bands (Shop/Band) alternating with plain sections.

// favorites is null while it's still loading. The band is there either way, so
// the page doesn't jump when the list arrives.
function FavoritesBand({ favorites, favoritesError, recipes }) {
  const bySlug = new Map(recipes.map((recipe) => [recipe.recipeUrlSlug, recipe]));
  // Saved order, newest first. A recipe that's since been unpublished just drops out.
  const saved = favorites ? favorites.map((slug) => bySlug.get(slug)).filter(Boolean) : [];

  let content;
  if (!favorites) {
    content = <p role="status">Loading your favorites...</p>;
  } else if (favoritesError) {
    content = (
      <>
        <p role="alert">
          We couldn&apos;t load your favorites. They&apos;re still saved. Check your connection and try again.
        </p>
        <p className={styles['band-last']}>
          <button type="button" onClick={reloadFavorites}>
            Try again
          </button>
        </p>
      </>
    );
  } else if (saved.length === 0) {
    content = (
      <p className={styles['band-last']}>
        Nothing saved yet. Tap the heart on any recipe and it&apos;ll show up here.{' '}
        <Link href="/cocktail-recipes">Browse cocktail recipes</Link>
      </p>
    );
  } else {
    content = (
      <>
        <p>The recipes you&apos;ve saved, newest first.</p>
        <div className="listings-3-col">
          {saved.slice(0, PREVIEW_COUNT).map((recipe) => (
            <RecipeListingCard key={recipe.recipeUrlSlug} recipe={recipe} />
          ))}
        </div>
        <p className={`${styles['band-last']} ${styles['band-more']}`}>
          <Link href="/account/favorites">
            {saved.length > PREVIEW_COUNT ? `See all ${saved.length} favorites` : 'Go to My Favorites'}
          </Link>
        </p>
      </>
    );
  }

  return (
    <Band variant="night">
      <h2>My Favorites</h2>
      {content}
    </Band>
  );
}

function BarSection({ bar, bottles, bottlesError, barGroups, recipes }) {
  const { kinds, kindByKey } = splitBarGroups(barGroups);
  const ownedKeys = shelfKeys(bottles, kindByKey);
  const products = groupProducts(bottles || [], kinds, kindByKey);
  const shelfRef = useRef(null);
  const [clipped, setClipped] = useState(false);
  const bottleCount = bottles ? bottles.length : 0;
  const shelfShown = Boolean(bar && bottles && !bottlesError && bottleCount > 0);
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return undefined;
    const measure = () => setClipped(shelf.scrollHeight > shelf.clientHeight + 1);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [bottleCount, shelfShown]);
  const matches = matchRecipesToBar(ownedKeys, recipes).sort(photosFirst);

  let content;
  if (!bar || !bottles) {
    content = <p role="status">Loading your bar...</p>;
  } else if (bottlesError) {
    content = (
      <>
        <p role="alert">
          We couldn&apos;t load your bottles. They&apos;re still saved. Check your connection and try again.
        </p>
        <p>
          <button type="button" onClick={reloadBottles}>
            Try again
          </button>
        </p>
      </>
    );
  } else if (bottles.length === 0) {
    content = (
      <>
        <p>Tell us which bottles you have at home and we&apos;ll show you what you can make with them.</p>
        <p className={styles['see-all']}>
          <Link className="button-primary" href="/account/my-bar">
            Set up my bar
          </Link>
        </p>
      </>
    );
  } else {
    content = (
      <>
        <p>
          What you have at home, and <Link href="/account/my-bar#recipes">what you can make with it</Link>.
        </p>
        <Link
          href="/account/my-bar"
          className={styles['shelf-link']}
          aria-label={`Your bar: ${bottleCount} ${bottleCount === 1 ? 'bottle' : 'bottles'}. Open My Bar`}
        >
          <BottleShelf capped shelfRef={shelfRef} products={products} grouped />
        </Link>
        {matches.length > 0 && (
          <>
            <h3>Recipes for your bar</h3>
            <div className="listings-3-col">
              {matches.slice(0, PREVIEW_COUNT).map((recipe) => (
                <RecipeListingCard key={recipe.recipeUrlSlug} recipe={recipe} />
              ))}
            </div>
          </>
        )}
        <p className={styles['see-all']}>
          <Link className="button-primary" href="/account/my-bar">
            {matches.length > PREVIEW_COUNT ? `See all ${matches.length} recipes for your bar` : 'Go to My Bar'}
          </Link>
        </p>
      </>
    );
  }

  return (
    <div className="constrained-content">
      <section className={styles.section}>
        <div className={styles['bar-head']}>
          <h2 className="text-brand-purple">My Bar</h2>
          {shelfShown && (
            <Link href="/account/my-bar" className="button-secondary">
              {clipped ? `See all ${bottleCount} bottles` : 'Open my bar'}
            </Link>
          )}
        </div>
        {content}
      </section>
    </div>
  );
}

// Recipes they gave 4 or 5 stars, best first. Ones in their favorites are left
// out so this section doesn't repeat that band. Shows nothing at all until
// there's a recipe to show.
function TopRatedSection({ ratedRecipes, favorites, recipes }) {
  const bySlug = new Map(recipes.map((recipe) => [recipe.recipeUrlSlug, recipe]));
  const top = ratedRecipes
    .filter(({ slug, rating }) => rating >= 4 && !favorites.includes(slug) && bySlug.has(slug))
    .slice(0, PREVIEW_COUNT);
  if (top.length === 0) return null;

  return (
    <div className="constrained-content">
      <section className={`${styles.section} ${styles['after-band']}`}>
        <h2 className="text-brand-purple">Your top rated</h2>
        <p>The ones you gave 4 or 5 stars.</p>
        <div className="listings-3-col">
          {top.map(({ slug, rating }) => (
            <RecipeListingCard key={slug} recipe={bySlug.get(slug)} myRating={rating} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function AccountHome({ recipes, barGroups }) {
  const { status, firstName, favorites, favoritesError, bar, bottles, bottlesError, ratedRecipes } = useAccount();
  const signedIn = status === 'signedIn';
  useEffect(() => {
    if (signedIn) loadRatedRecipes();
  }, [signedIn]);

  return (
    <ContentWrapper>
      <Head>
        <title>My Account - Cocktail Underground</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="constrained-content">
        <div className={styles.hero}>
          <h1 className="text-brand-purple">
            {status !== 'signedOut' && firstName ? `Hi ${firstName}` : 'My Account'}
          </h1>
        </div>

        {!accountsEnabled && <p>Accounts aren&apos;t available right now.</p>}
        {accountsEnabled && status === 'signedOut' && (
          <>
            <p>Sign in to save your favorite recipes and keep track of what&apos;s in your bar.</p>
            <button type="button" onClick={() => openSignIn({ trigger: 'account_home' })}>
              Sign in
            </button>
          </>
        )}
        {status !== 'signedOut' && !signedIn && <p role="status">Loading your account...</p>}
      </div>

      {/* The bands sit outside the page column so they run edge to edge. */}
      {signedIn && (
        <>
          {/* No checklist means Strapi couldn't be read at build time: leave My Bar out. */}
          {barGroups.length > 0 && (
            <BarSection
              bar={bar}
              bottles={bottles}
              bottlesError={bottlesError}
              barGroups={barGroups}
              recipes={recipes}
            />
          )}
          <FavoritesBand favorites={favorites} favoritesError={favoritesError} recipes={recipes} />
          {favorites && !favoritesError && ratedRecipes && (
            <TopRatedSection ratedRecipes={ratedRecipes} favorites={favorites} recipes={recipes} />
          )}
        </>
      )}

      <div className="constrained-content">
        <AccountFooter />
      </div>
    </ContentWrapper>
  );
}
