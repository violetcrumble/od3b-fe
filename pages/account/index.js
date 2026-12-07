import { useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import BarPills from '../../components/Account/BarPills/BarPills';
import Band from '../../components/Shop/Band';
import { GET_ALL_BAR_ITEMS, GET_ALL_RECIPE_BAR_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import matchRecipesToBar from '../../utils/matchRecipesToBar';
import { recipesWithBarNeeds } from '../../utils/recipeBarNeeds';
import groupBarItems from '../../utils/barItems';
import { accountsEnabled, loadRatedRecipes, openSignIn, reloadFavorites, useAccount } from '../../utils/accountStore';
import styles from '../../styles/pages/AccountHome.module.scss';

// How many recipe cards each section previews before linking to its full page.
const PREVIEW_COUNT = 3;

// The account home: where signing in from the header lands. Prebuilt with the
// bar checklist and every recipe's title, slug, photo and the bottles it needs; this person's favorites and bar come
// from Supabase in the browser.
export async function getStaticProps() {
  const [{ recipes }, barItems] = await Promise.all([
    strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES),
    // If Strapi can't serve Bar Items (the type isn't deployed yet, or the
    // public role can't read it), build with an empty checklist. Without this
    // one failed query would fail the whole site's build.
    strapiQueryCached(GET_ALL_BAR_ITEMS)
      .then((data) => data.barItems)
      .catch((error) => {
        console.warn(`My Bar is building without its checklist: ${error.message}`);
        return [];
      }),
  ]);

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
    // Not "Nothing saved yet": their favorites are fine, the list just didn't arrive.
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

// bar is null while it's still loading.
function BarSection({ bar, barGroups, recipes }) {
  const allItems = barGroups.flatMap((group) => group.items);
  // Only bottles still on the checklist count (see My Bar).
  const ownedKeys = bar ? allItems.filter((item) => bar[item.key] !== undefined).map((item) => item.key) : [];
  const matches = matchRecipesToBar(ownedKeys, recipes);

  let content;
  if (!bar) {
    content = <p role="status">Loading your bar...</p>;
  } else if (ownedKeys.length === 0) {
    content = (
      <>
        <p>Tell us which bottles you have at home and we&apos;ll show you what you can make with them.</p>
        <p className={styles['see-all']}>
          <Link href="/account/my-bar">Set up my bar</Link>
        </p>
      </>
    );
  } else {
    content = (
      <>
        <p>What you have at home, and what you can make with it.</p>
        <BarPills items={allItems} bar={bar} />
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
          <Link href="/account/my-bar">
            {matches.length > PREVIEW_COUNT ? `See all ${matches.length} recipes for your bar` : 'Go to My Bar'}
          </Link>
        </p>
      </>
    );
  }

  return (
    <div className="constrained-content">
      <section className={styles.section}>
        <h2 className="text-brand-purple">My Bar</h2>
        {content}
      </section>
    </div>
  );
}

// Recipes they gave 4 or 5 stars, best first. Ones in their favorites are left
// out so this band doesn't repeat the first one. Shows nothing at all until
// there's a recipe to show. It's last on the page because it's the one that
// can be missing: in the middle, its absence would leave two bands touching.
function TopRatedBand({ ratedRecipes, favorites, recipes }) {
  const bySlug = new Map(recipes.map((recipe) => [recipe.recipeUrlSlug, recipe]));
  const top = ratedRecipes
    .filter(({ slug, rating }) => rating >= 4 && !favorites.includes(slug) && bySlug.has(slug))
    .slice(0, PREVIEW_COUNT);
  if (top.length === 0) return null;

  return (
    <Band variant="night">
      <h2>Your top rated</h2>
      <p>The ones you gave 4 or 5 stars.</p>
      <div className={`listings-3-col ${styles['band-last-cards']}`}>
        {top.map(({ slug, rating }) => (
          <RecipeListingCard key={slug} recipe={bySlug.get(slug)} myRating={rating} />
        ))}
      </div>
    </Band>
  );
}

export default function AccountHome({ recipes, barGroups }) {
  const { status, firstName, favorites, favoritesError, bar, ratedRecipes } = useAccount();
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
          <FavoritesBand favorites={favorites} favoritesError={favoritesError} recipes={recipes} />
          {/* No checklist means Strapi couldn't be read at build time: leave My Bar out. */}
          {barGroups.length > 0 && <BarSection bar={bar} barGroups={barGroups} recipes={recipes} />}
          {favorites && !favoritesError && ratedRecipes && (
            <TopRatedBand ratedRecipes={ratedRecipes} favorites={favorites} recipes={recipes} />
          )}
        </>
      )}

      <div className="constrained-content">
        <AccountFooter />
      </div>
    </ContentWrapper>
  );
}
