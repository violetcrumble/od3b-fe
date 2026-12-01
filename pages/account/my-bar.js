import Head from 'next/head';
import Link from 'next/link';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import { BAR_GROUPS } from '../../data/barItems';
import { GET_ALL_RECIPE_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import matchRecipesToBar from '../../utils/matchRecipesToBar';
import { openSignIn, setBarItem, useAccount } from '../../utils/accountStore';
import styles from '../../styles/pages/MyBar.module.scss';

// Prebuilt with the checklist and every recipe's title, slug, spirits and
// photo. What this person owns comes from Supabase in the browser.
export async function getStaticProps() {
  const data = await strapiQueryCached(GET_ALL_RECIPE_SUMMARIES);

  return {
    props: {
      recipes: data.recipes,
    },
  };
}

export default function MyBar({ recipes }) {
  const { status, bar, barError } = useAccount();

  let body;
  if (status === 'signedOut') {
    body = (
      <>
        <p>Sign in to keep track of the bottles and ingredients you have at home.</p>
        <button type="button" onClick={openSignIn}>
          Sign in
        </button>
      </>
    );
  } else if (status !== 'signedIn' || !bar) {
    body = <p role="status">Loading your bar...</p>;
  } else {
    const ownedKeys = Object.keys(bar);
    const matches = matchRecipesToBar(ownedKeys, recipes);

    body = (
      <>
        <p>Tick what you have at home. Changes save as you go.</p>

        {barError && (
          <p className={styles.error} role="alert">
            That last change didn&apos;t save. Check your connection and try again.
          </p>
        )}

        {BAR_GROUPS.map((group) => (
          <fieldset key={group.id} className={styles.group}>
            <legend>{group.title}</legend>
            <ul className={styles.items}>
              {group.items.map((item) => {
                const owned = bar[item.key] !== undefined;
                return (
                  <li key={item.key}>
                    <label className={styles.item}>
                      <input
                        type="checkbox"
                        checked={owned}
                        onChange={(event) => setBarItem(item.key, event.target.checked)}
                      />
                      {item.label}
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))}

        <h2 className="text-teal">Recipes for your bar</h2>
        {matches.length === 0 ? (
          <p>
            Tick a spirit above and the recipes built on it show up here. Or{' '}
            <Link href="/cocktail-recipes">browse all cocktail recipes</Link>.
          </p>
        ) : (
          <>
            <p>
              {matches.length} {matches.length === 1 ? 'recipe uses' : 'recipes use'} the spirits you have. This goes by
              spirit only for now, so check each recipe for the other ingredients.
            </p>
            <div className="listings-3-col">
              {matches.map((recipe) => (
                <Link
                  className="listing-card"
                  key={recipe.recipeUrlSlug}
                  href={`/cocktail-recipes/${recipe.recipeUrlSlug}`}
                >
                  <RecipeListingCard recipe={recipe} />
                </Link>
              ))}
            </div>
          </>
        )}
      </>
    );
  }

  return (
    <ContentWrapper>
      <Head>
        <title>My Bar - Cocktail Underground</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="constrained-content">
        <h1 className="text-brand-purple">My Bar</h1>
        {body}
        <AccountFooter />
      </div>
    </ContentWrapper>
  );
}
