import Head from 'next/head';
import Link from 'next/link';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import { GET_ALL_RECIPE_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import { accountsEnabled, openSignIn, reloadFavorites, useAccount } from '../../utils/accountStore';

// The page itself is prebuilt with every recipe's title, slug and photo (the
// same data the recipes index uses). Which ones this person saved comes from
// Supabase in the browser, so nothing personal is ever in the HTML.
export async function getStaticProps() {
  const data = await strapiQueryCached(GET_ALL_RECIPE_SUMMARIES);

  return {
    props: {
      recipes: data.recipes,
    },
  };
}

export default function Favorites({ recipes }) {
  const { status, favorites, favoritesError } = useAccount();

  let body;
  if (!accountsEnabled) {
    body = <p>Accounts aren&apos;t available right now.</p>;
  } else if (status === 'signedOut') {
    body = (
      <>
        <p>Sign in to see the recipes you&apos;ve saved.</p>
        <button type="button" onClick={() => openSignIn({ trigger: 'favorites_page' })}>
          Sign in
        </button>
      </>
    );
  } else if (status !== 'signedIn' || !favorites) {
    body = <p role="status">Loading your favorites...</p>;
  } else if (favoritesError) {
    // Not "Nothing saved yet": their favorites are fine, the list just didn't arrive.
    body = (
      <>
        <p role="alert">
          We couldn&apos;t load your favorites. They&apos;re still saved. Check your connection and try again.
        </p>
        <button type="button" onClick={reloadFavorites}>
          Try again
        </button>
      </>
    );
  } else {
    const bySlug = new Map(recipes.map((recipe) => [recipe.recipeUrlSlug, recipe]));
    // Saved order, newest first. A recipe that's since been unpublished just drops out.
    const saved = favorites.map((slug) => bySlug.get(slug)).filter(Boolean);

    body =
      saved.length === 0 ? (
        <p>
          Nothing saved yet. Tap the heart on any recipe and it&apos;ll show up here.{' '}
          <Link href="/cocktail-recipes">Browse cocktail recipes</Link>
        </p>
      ) : (
        <div className="listings-3-col">
          {saved.map((recipe) => (
            <RecipeListingCard key={recipe.recipeUrlSlug} recipe={recipe} />
          ))}
        </div>
      );
  }

  return (
    <ContentWrapper>
      <Head>
        <title>My Favorites - Cocktail Underground</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="constrained-content">
        <Breadcrumb items={[{ name: 'My Account', url: '/account' }, { name: 'My Favorites' }]} />
        <h1 className="text-brand-purple">My Favorites</h1>
        {body}
        <AccountFooter />
      </div>
    </ContentWrapper>
  );
}
