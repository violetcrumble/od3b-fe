import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import ContentWrapper from '../../components/ContentWrapper.js';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import BarPills from '../../components/Account/BarPills/BarPills';
import BarRecipes from '../../components/Account/BarRecipes/BarRecipes';
import BottleShelf from '../../components/Account/Bottles/BottleShelf';
import { GET_ALL_RECIPE_BAR_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import loadBarItems from '../../utils/loadBarItems';
import { rankBarMatches } from '../../utils/matchRecipesToBar';
import { recipesWithBarNeeds } from '../../utils/recipeBarNeeds';
import groupBarItems from '../../utils/barItems';
import { groupProducts, shelfKeys, shortName, splitBarGroups } from '../../utils/barShelf';
import { accountsEnabled } from '../../utils/accountStore';
import { fetchSharedBar } from '../../utils/sharedBar';
import { heroShareImage } from '../../components/HeroImage/HeroImage';
import styles from '../../styles/pages/SharedBar.module.scss';

const DEFAULT_TITLE = 'A home bar on Cocktail Underground';
const SHARE_DESCRIPTION = "See what's on this home bar's shelf and which cocktails it can make.";

export async function getStaticProps() {
  const [{ recipes }, barItems] = await Promise.all([strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES), loadBarItems()]);

  return {
    props: {
      barGroups: groupBarItems(barItems),
      recipes: recipesWithBarNeeds(recipes, barItems),
    },
  };
}

function SharedShelf({ shared, barGroups, recipes }) {
  const { tickGroups, kinds, kindByKey } = splitBarGroups(barGroups);
  const tickItems = tickGroups.flatMap((group) => group.items);
  const onHandCount = tickItems.filter((item) => shared.bar[item.key] !== undefined).length;
  const products = groupProducts(shared.bottles, kinds, kindByKey);
  const ownedKeys = shelfKeys(shared.bottles, kindByKey);
  const tickNames = new Map(tickItems.map((item) => [item.key, shortName(item.name).toLowerCase()]));
  const matches = rankBarMatches(ownedKeys, recipes, shared.bar, tickNames);
  const readyCount = matches.filter(({ needed }) => needed.length === 0).length;
  const count = shared.levels ? shared.bottles.length : products.length;

  if (shared.bottles.length === 0) {
    return <p>There aren&apos;t any bottles on this shelf yet.</p>;
  }

  return (
    <>
      <p className={styles.stats}>
        <strong>{count}</strong> {count === 1 ? 'bottle' : 'bottles'} on the shelf
        {matches.length > 0 && (
          <>
            .{' '}
            <a href="#recipes">
              <strong>{matches.length}</strong> {matches.length === 1 ? 'recipe' : 'recipes'}
            </a>{' '}
            {matches.length === 1 ? 'matches' : 'match'} these bottles
            {readyCount > 0 && `, and ${readyCount} ${readyCount === 1 ? 'needs' : 'need'} nothing else`}
          </>
        )}
        .
        {matches.length > 0 && (
          <>
            {' '}
            <Link href={`/account/my-bar?seen=${matches.length}`}>What does yours make?</Link>
          </>
        )}
      </p>

      <BottleShelf products={products} grouped plain={!shared.levels} />

      {onHandCount > 0 && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Also on hand ({onHandCount})</h2>
          <BarPills items={tickItems} bar={shared.bar} />
        </section>
      )}

      <BarRecipes shared matches={matches} kinds={kinds} ownedKeys={ownedKeys} />
    </>
  );
}

export default function SharedBar({ recipes, barGroups }) {
  const { asPath } = useRouter();
  const [result, setResult] = useState({ status: 'loading' });

  useEffect(() => {
    const handle = decodeURIComponent(window.location.pathname.split('/')[2] || '').toLowerCase();
    const lookup = !accountsEnabled || !handle || handle === 'shared' ? Promise.resolve(null) : fetchSharedBar(handle);
    let current = true;
    lookup
      .then((shared) => current && setResult(shared ? { status: 'ready', shared } : { status: 'missing' }))
      .catch(() => current && setResult({ status: 'failed' }));
    return () => {
      current = false;
    };
  }, [asPath]);

  const title = (result.status === 'ready' && result.shared.name) || DEFAULT_TITLE;

  let body;
  if (result.status === 'loading') {
    body = <p role="status">Loading this bar...</p>;
  } else if (result.status === 'failed') {
    body = <p role="alert">We couldn&apos;t load this bar. Check your connection and try again.</p>;
  } else if (result.status === 'missing') {
    body = <p>This bar isn&apos;t shared. The link may have been turned off or changed.</p>;
  } else if (barGroups.length === 0) {
    body = <p>Shared bars aren&apos;t available right now. Check back soon.</p>;
  } else {
    body = <SharedShelf shared={result.shared} barGroups={barGroups} recipes={recipes} />;
  }

  return (
    <ContentWrapper>
      <Head>
        <title>{`${title} - Cocktail Underground`}</title>
        <meta name="robots" content="noindex" />
        <meta name="description" content={SHARE_DESCRIPTION} />
        <meta property="og:title" content={DEFAULT_TITLE} />
        <meta property="og:description" content={SHARE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={heroShareImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="Cocktail Underground" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="constrained-content">
        <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'Shared bar' }]} />
        <h1 className="text-brand-purple">{title}</h1>
        <p className={styles.yours}>
          <Link href="/account/my-bar">Build your own bar</Link>
          {" and see what you can make with the bottles you have. It's free."}
        </p>
        {body}
      </div>
    </ContentWrapper>
  );
}
