import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import BarPills from '../../components/Account/BarPills/BarPills';
import { GET_ALL_BAR_ITEMS, GET_ALL_RECIPE_BAR_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import matchRecipesToBar, { bottleUnlocks } from '../../utils/matchRecipesToBar';
import { recipesWithBarNeeds } from '../../utils/recipeBarNeeds';
import groupBarItems from '../../utils/barItems';
import { SPIRITS_GROUP } from '../../data/barIngredientRules';
import { accountsEnabled, openSignIn, setBarItem, useAccount } from '../../utils/accountStore';
import styles from '../../styles/pages/MyBar.module.scss';

// Prebuilt with the checklist and every recipe's title, slug, photo and the
// bottles it needs. What this person owns comes from Supabase in the browser,
// or from this browser's own storage until they sign in (utils/accountStore).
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

// "+3 recipes": what adding this one bottle would open up.
function UnlockTag({ count }) {
  if (!count) return null;
  return (
    <span className={styles.unlock}>
      +{count} {count === 1 ? 'recipe' : 'recipes'}
    </span>
  );
}

function Checklist({ groups, bar, unlocks }) {
  return groups.map((group) => (
    <fieldset key={group.id} className={styles.group}>
      <legend>{group.title}</legend>
      <ul className={styles.items}>
        {group.items.map((item) => (
          <li key={item.key}>
            <label className={styles.item}>
              <input
                type="checkbox"
                checked={bar[item.key] !== undefined}
                onChange={(event) => setBarItem(item.key, event.target.checked)}
              />
              {item.name}
              {bar[item.key] === undefined && <UnlockTag count={unlocks[item.key]} />}
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  ));
}

// Only mounted once the bar has loaded, so the starting view can depend on it:
// an empty bar opens on the spirits to tick ('setup'), anything else opens on
// the summary. The view is kept in state, not worked out from the bar on each
// render, or ticking a first spirit would flip the page to the summary.
// 'edit' is the full checklist.
function BarBody({ bar, barError, barGroups, recipes }) {
  const allItems = barGroups.flatMap((group) => group.items);
  // Only bottles still on the checklist count. One that's been taken out of
  // Strapi since it was ticked would otherwise be counted with no pill to show.
  const ownedKeys = allItems.filter((item) => bar[item.key] !== undefined).map((item) => item.key);
  const [view, setView] = useState(() => (ownedKeys.length === 0 ? 'setup' : 'summary'));
  const matches = matchRecipesToBar(ownedKeys, recipes);
  const unlocks = bottleUnlocks(ownedKeys, recipes);
  // The three bottles that would each open up the most recipes by themselves.
  const oneBottleAway = allItems
    .filter((item) => unlocks[item.key])
    .sort((a, b) => unlocks[b.key] - unlocks[a.key])
    .slice(0, 3);

  function showView(next) {
    setView(next);
    // The page gets much shorter or longer, so start again from the top.
    window.scrollTo(0, 0);
  }

  const doneButton = (
    <button type="button" onClick={() => showView('summary')}>
      Done
    </button>
  );

  return (
    <>
      {barError && (
        <p className={styles.error} role="alert">
          That last change didn&apos;t save. Check your connection and try again.
        </p>
      )}

      {view === 'summary' && (
        <section className={styles.summary}>
          <div className={styles['summary-heading']}>
            <h2 className="text-brand-teal">In your bar ({ownedKeys.length})</h2>
            <button type="button" onClick={() => showView('edit')}>
              {ownedKeys.length === 0 ? 'Set up my bar' : 'Edit my bar'}
            </button>
          </div>
          {ownedKeys.length === 0 ? (
            <p>Nothing in your bar yet.</p>
          ) : (
            <BarPills items={allItems} bar={bar} onRemove={(key) => setBarItem(key, false)} />
          )}

          {ownedKeys.length > 0 && oneBottleAway.length > 0 && (
            <>
              <h3 className={styles['away-heading']}>One bottle away</h3>
              <ul className={styles.away}>
                {oneBottleAway.map((item) => (
                  <li key={item.key}>
                    <span>
                      {item.name.replace(/\s*\(.*\)$/, '')}
                      <UnlockTag count={unlocks[item.key]} />
                    </span>
                    <button
                      type="button"
                      aria-label={`Add ${item.name} to your bar`}
                      onClick={() => setBarItem(item.key, true)}
                    >
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {view === 'setup' && (
        <section>
          <p>Start with the spirits you have at home. Changes save as you go.</p>
          {/* By handle, not position, so reordering groups in Strapi can't change where a new account starts. */}
          <Checklist groups={barGroups.filter((group) => group.id === SPIRITS_GROUP)} bar={bar} unlocks={unlocks} />
          <div className={styles.actions}>
            <button type="button" onClick={() => showView('edit')}>
              Add liqueurs, bitters and more
            </button>
            {doneButton}
          </div>
        </section>
      )}

      {view === 'edit' && (
        <section>
          <div className={styles.actions}>
            <p>Tick what you have at home. Changes save as you go.</p>
            {doneButton}
          </div>
          <Checklist groups={barGroups} bar={bar} unlocks={unlocks} />
          <div className={styles.actions}>{doneButton}</div>
        </section>
      )}

      <h2 className="text-brand-teal">Recipes for your bar{matches.length > 0 && ` (${matches.length})`}</h2>
      {matches.length === 0 ? (
        <p>
          Tick the bottles you have and the recipes you can make show up here. Or{' '}
          <Link href="/cocktail-recipes">browse all cocktail recipes</Link>.
        </p>
      ) : (
        <>
          <p>
            You have every spirit, liqueur and bitters these call for. Juices, syrups and mixers aren&apos;t checked
            yet, so look over each recipe for the rest.
          </p>
          <div className="listings-3-col">
            {matches.map((recipe) => (
              <RecipeListingCard key={recipe.recipeUrlSlug} recipe={recipe} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function MyBar({ recipes, barGroups }) {
  const { status, bar, barError } = useAccount();

  let body;
  if (!accountsEnabled) {
    body = <p>Accounts aren&apos;t available right now.</p>;
  } else if (barGroups.length === 0) {
    // The checklist couldn't be read from Strapi when the site was built.
    body = <p>My Bar isn&apos;t available right now. Check back soon.</p>;
  } else if ((status !== 'signedIn' && status !== 'signedOut') || !bar) {
    body = <p role="status">Loading your bar...</p>;
  } else {
    body = (
      <>
        {/* Signed out, My Bar still works: the ticks are kept in this browser
            and join the account at sign-in. */}
        {status === 'signedOut' && (
          <p className={styles.notice}>
            Your bar is saved on this device.{' '}
            <button type="button" onClick={() => openSignIn({ trigger: 'my_bar_notice' })}>
              Sign in
            </button>{' '}
            to keep it and use it anywhere.
          </p>
        )}
        {/* Keyed so signing out starts again from the top, on this browser's bar. */}
        <BarBody key={status} bar={bar} barError={barError} barGroups={barGroups} recipes={recipes} />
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
        <Breadcrumb items={[{ name: 'My Account', url: '/account' }, { name: 'My Bar' }]} />
        <h1 className="text-brand-purple">My Bar</h1>
        {body}
        <AccountFooter />
      </div>
    </ContentWrapper>
  );
}
