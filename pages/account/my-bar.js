import { Fragment, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import BarPills from '../../components/Account/BarPills/BarPills';
import AddBottleForm from '../../components/Account/Bottles/AddBottleForm';
import BottleShelf from '../../components/Account/Bottles/BottleShelf';
import ProductCard from '../../components/Account/Bottles/BottleRows';
import { GET_ALL_RECIPE_BAR_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import loadBarItems from '../../utils/loadBarItems';
import matchRecipesToBar, { bottleUnlocks } from '../../utils/matchRecipesToBar';
import { recipesWithBarNeeds } from '../../utils/recipeBarNeeds';
import groupBarItems from '../../utils/barItems';
import { groupProducts, isLow, normalizeText, shelfKeys, splitBarGroups } from '../../utils/barShelf';
import { WHISKEY_FILTER_KEYS } from '../../data/barShelf';
import {
  accountsEnabled,
  addBottles,
  openSignIn,
  removeBottle,
  setBarItem,
  updateBottle,
  useAccount,
} from '../../utils/accountStore';
import styles from '../../styles/pages/MyBar.module.scss';

const FEEDBACK_MAILTO = `mailto:bonnie@cocktailunderground.com?subject=${encodeURIComponent('My Bar feedback')}`;

export async function getStaticProps() {
  const [{ recipes }, barItems] = await Promise.all([strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES), loadBarItems()]);

  return {
    props: {
      barGroups: groupBarItems(barItems),
      recipes: recipesWithBarNeeds(recipes, barItems),
    },
  };
}

function UnlockTag({ count }) {
  if (!count) return null;
  return (
    <span className={styles.unlock}>
      +{count} {count === 1 ? 'recipe' : 'recipes'}
    </span>
  );
}

function Checklist({ groups, bar }) {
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
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  ));
}

const STATE_FILTERS = [
  ['all', 'All'],
  ['open', 'Open'],
  ['sealed', 'Sealed'],
  ['low', 'Running low'],
];

const matchesState = (bottle, filter) =>
  filter === 'all' ||
  (filter === 'open' && !bottle.sealed) ||
  (filter === 'sealed' && bottle.sealed) ||
  (filter === 'low' && isLow(bottle));

function matchesKind(kind, kindFilter) {
  if (kindFilter === 'all') return true;
  if (kindFilter === 'whiskeys') return WHISKEY_FILTER_KEYS.includes(kind.key);
  if (kindFilter.startsWith('group:')) return kind.groupId === kindFilter.slice(6);
  return kind.key === kindFilter;
}

function KindFilter({ products, total, value, onChange }) {
  const counts = new Map();
  const groups = [];
  products.forEach(({ kind, bottles }) => {
    counts.set(kind.key, (counts.get(kind.key) || 0) + bottles.length);
    let group = groups.find((entry) => entry.id === kind.groupId);
    if (!group) {
      group = { id: kind.groupId, title: kind.groupTitle, count: 0, kinds: [] };
      groups.push(group);
    }
    group.count += bottles.length;
    if (!group.kinds.includes(kind)) group.kinds.push(kind);
  });
  const whiskeys = WHISKEY_FILTER_KEYS.filter((key) => counts.has(key));
  const whiskeyTotal = whiskeys.reduce((sum, key) => sum + counts.get(key), 0);

  return (
    <label>
      Show
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="all">All bottles ({total})</option>
        {groups.map((group) => (
          <Fragment key={group.id}>
            {group.kinds.length > 1 && (
              <option value={`group:${group.id}`}>
                All {group.title.toLowerCase()} ({group.count})
              </option>
            )}
            {group.kinds.some((kind) => kind.key === whiskeys[0]) && whiskeys.length > 1 && (
              <option value="whiskeys">All whiskeys ({whiskeyTotal})</option>
            )}
            {group.kinds.map((kind) => (
              <option key={kind.key} value={kind.key}>
                {kind.name} ({counts.get(kind.key)})
              </option>
            ))}
          </Fragment>
        ))}
      </select>
    </label>
  );
}

function BarBody({ bar, bottles, barError, barGroups, recipes }) {
  const { tickGroups, kinds, kindByKey } = splitBarGroups(barGroups);
  const tickItems = tickGroups.flatMap((group) => group.items);
  const onHandCount = tickItems.filter((item) => bar[item.key] !== undefined).length;

  const [form, setForm] = useState(() => (bottles.length === 0 ? { id: 0, preset: null } : null));
  const [view, setView] = useState('shelf');
  const [stateFilter, setStateFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState('all');
  const [sort, setSort] = useState('kind');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [editingOnHand, setEditingOnHand] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const ownedKeys = shelfKeys(bottles, kindByKey);
  const matches = matchRecipesToBar(ownedKeys, recipes);
  const unlocks = bottleUnlocks(ownedKeys, recipes);
  const oneBottleAway = kinds
    .filter((kind) => unlocks[kind.key])
    .sort((a, b) => unlocks[b.key] - unlocks[a.key])
    .slice(0, 3);

  const products = groupProducts(bottles, kinds, kindByKey);
  const wanted = normalizeText(search.trim());
  const shown = products
    .filter(
      (product) =>
        matchesKind(product.kind, kindFilter) &&
        (!wanted || normalizeText(product.name).includes(wanted) || normalizeText(product.kind.name).includes(wanted)),
    )
    .map((product) => ({ ...product, bottles: product.bottles.filter((bottle) => matchesState(bottle, stateFilter)) }))
    .filter((product) => product.bottles.length > 0);
  const lowest = (product) =>
    Math.min(101, ...product.bottles.filter((bottle) => !bottle.sealed).map((bottle) => bottle.fill));
  if (sort === 'name') shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'low') shown.sort((a, b) => lowest(a) - lowest(b) || a.name.localeCompare(b.name));

  const statLink = (value, count, label) => (
    <button
      type="button"
      className={styles.stat}
      aria-pressed={stateFilter === value}
      onClick={() => setStateFilter(stateFilter === value ? 'all' : value)}
    >
      <strong>{count}</strong> {label}
    </button>
  );
  const activeControls = [stateFilter !== 'all', kindFilter !== 'all', sort !== 'kind'].filter(Boolean).length;
  const shownCount = shown.reduce((sum, product) => sum + product.bottles.length, 0);
  const openCount = bottles.filter((bottle) => !bottle.sealed).length;
  const lowCount = bottles.filter(isLow).length;
  const selected = selectedId && products.find((product) => product.id === selectedId);

  function openForm(preset) {
    setForm((current) => ({ id: (current?.id || 0) + 1, preset }));
    window.scrollTo(0, 0);
  }

  function showEverything() {
    setStateFilter('all');
    setKindFilter('all');
    setSearch('');
  }

  const cardActions = {
    onUpdate: updateBottle,
    onRemove: removeBottle,
    onAddAnother: (product) => openForm({ name: product.name, kindKey: product.kind.key }),
  };

  return (
    <>
      {barError && (
        <p className={styles.error} role="alert">
          That last change didn&apos;t save. Check your connection and try again.
        </p>
      )}

      <section className={styles.summary}>
        <div className={`${styles['summary-heading']} ${styles['shelf-heading']}`}>
          <h2 className={styles.heading}>On my shelf ({bottles.length})</h2>
          {!form && (
            <button type="button" className={styles.add} aria-label="Add a bottle" onClick={() => openForm(null)}>
              <span className={styles.plus} aria-hidden="true">
                +
              </span>
              <span>
                Add<span className={styles['add-more']}> a bottle</span>
              </span>
            </button>
          )}
        </div>

        {bottles.length === 0 && (
          <p>
            Add the bottles you have at home: which ones, how many, and how full they are. The recipes you can make show
            up below.
          </p>
        )}

        {form && (
          <AddBottleForm
            key={form.id}
            kinds={kinds}
            kindByKey={kindByKey}
            bottles={bottles}
            preset={form.preset}
            onAdd={(entries) => {
              addBottles(entries);
              showEverything();
            }}
            onClose={() => setForm(null)}
          />
        )}

        {bottles.length > 0 && (
          <>
            <p className={styles.stats}>
              {statLink('open', openCount, 'open')}, {statLink('sealed', bottles.length - openCount, 'sealed')}, and{' '}
              {statLink('low', lowCount, 'running low')}.
              {shownCount !== bottles.length && (
                <>
                  {' '}
                  Showing <strong>{shownCount}</strong>.
                </>
              )}
            </p>

            <div className={styles.tools}>
              <div className={styles.finder}>
                <input
                  type="search"
                  value={search}
                  placeholder="Search my bottles"
                  aria-label="Search my bottles"
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className={styles['controls-wrap']}>
                <button
                  type="button"
                  className={styles['controls-toggle']}
                  aria-expanded={showControls}
                  aria-controls="bar-controls"
                  onClick={() => setShowControls(!showControls)}
                >
                  Filter and sort{activeControls > 0 && ` (${activeControls})`}
                </button>
                {showControls && (
                  <div id="bar-controls" className={styles.controls}>
                    <KindFilter
                      products={products}
                      total={bottles.length}
                      value={kindFilter}
                      onChange={setKindFilter}
                    />
                    <label>
                      Sort
                      <select value={sort} onChange={(event) => setSort(event.target.value)}>
                        <option value="kind">By kind</option>
                        <option value="name">Name, A to Z</option>
                        <option value="low">Lowest level first</option>
                      </select>
                    </label>
                    <div className={styles.filters} role="group" aria-label="Bottle status">
                      {STATE_FILTERS.map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={stateFilter === value}
                          onClick={() => setStateFilter(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {activeControls > 0 && (
                      <button
                        type="button"
                        className={styles.reset}
                        onClick={() => {
                          setStateFilter('all');
                          setKindFilter('all');
                          setSort('kind');
                        }}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className={`${styles['stage-bar']} ${view === 'shelf' && shown.length > 0 ? styles.joined : ''}`}>
              <span className={styles.help}>
                <button
                  type="button"
                  aria-label="How the shelf works"
                  aria-expanded={showHelp}
                  onClick={() => setShowHelp(!showHelp)}
                >
                  i
                </button>
                {showHelp && (
                  <span className={styles['help-note']} role="note">
                    Tap a bottle to update it. A gold cap means it&apos;s still sealed, and a gold tag counts the sealed
                    ones behind an open bottle.
                  </span>
                )}
              </span>
              <span className={styles.views}>
                <button type="button" aria-pressed={view === 'shelf'} onClick={() => setView('shelf')}>
                  Shelf
                </button>
                <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
                  List
                </button>
              </span>
            </div>

            {shown.length === 0 && <p>No bottles match.</p>}

            {shown.length > 0 && view === 'shelf' && (
              <>
                <BottleShelf
                  attached
                  products={shown}
                  grouped={sort === 'kind'}
                  selectedId={selectedId}
                  onSelect={(id) => setSelectedId((current) => (current === id ? null : id))}
                />
                {selected && (
                  <ProductCard panel product={selected} onClose={() => setSelectedId(null)} {...cardActions} />
                )}
              </>
            )}

            {shown.length > 0 && view === 'list' && (
              <div className={styles.cards}>
                {shown.map((product) => (
                  <ProductCard key={product.id} product={product} {...cardActions} />
                ))}
              </div>
            )}
          </>
        )}

        {bottles.length > 0 && oneBottleAway.length > 0 && (
          <>
            <h3 className={`${styles.heading} ${styles['away-heading']}`}>One bottle away</h3>
            <ul className={styles.away}>
              {oneBottleAway.map((kind) => (
                <li key={kind.key}>
                  <span>
                    {kind.name}
                    <UnlockTag count={unlocks[kind.key]} />
                  </span>
                  <button
                    type="button"
                    aria-label={`Add ${kind.name} to your bar`}
                    onClick={() => openForm({ kindKey: kind.key })}
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={styles['on-hand']}>
        <div className={styles['summary-heading']}>
          <h2 className={styles.heading}>Also on hand{onHandCount > 0 && ` (${onHandCount})`}</h2>
          <button type="button" className={styles.edit} onClick={() => setEditingOnHand(!editingOnHand)}>
            {editingOnHand ? 'Done' : 'Edit'}
          </button>
        </div>
        <p>Syrups, juices, and mixers. These are simple checkboxes, with no brand or level.</p>
        {editingOnHand ? (
          <Checklist groups={tickGroups} bar={bar} />
        ) : (
          <BarPills items={tickItems} bar={bar} onRemove={(key) => setBarItem(key, false)} />
        )}
        {!editingOnHand && onHandCount === 0 && <p>Nothing checked off yet.</p>}
      </section>

      <h2 className={styles.heading}>Recipes for your bar{matches.length > 0 && ` (${matches.length})`}</h2>
      {matches.length === 0 ? (
        <p>
          Add the bottles you have and the recipes you can make show up here. Or{' '}
          <Link href="/cocktail-recipes">browse all cocktail recipes</Link>.
        </p>
      ) : (
        <>
          <p>
            You have every spirit, liqueur, and bitters these call for. Juices, syrups, and mixers aren&apos;t checked
            yet, so look over each recipe for the rest.
          </p>
          <div className="listings-3-col">
            {matches.map((recipe) => (
              <RecipeListingCard key={recipe.recipeUrlSlug} recipe={recipe} />
            ))}
          </div>
        </>
      )}

      <p className={styles.feedback}>
        Something look off? If My Bar shows a recipe you can&apos;t make, or leaves out one you can,{' '}
        <a href={FEEDBACK_MAILTO}>tell me</a>
        {" and I'll fix it."}
      </p>
    </>
  );
}

export default function MyBar({ recipes, barGroups }) {
  const { status, bar, bottles, barError } = useAccount();

  let body;
  if (!accountsEnabled) {
    body = <p>Accounts aren&apos;t available right now.</p>;
  } else if (barGroups.length === 0) {
    // The checklist couldn't be read from Strapi when the site was built.
    body = <p>My Bar isn&apos;t available right now. Check back soon.</p>;
  } else if ((status !== 'signedIn' && status !== 'signedOut') || !bar || !bottles) {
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
        <BarBody key={status} bar={bar} bottles={bottles} barError={barError} barGroups={barGroups} recipes={recipes} />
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
        <h1 className="sr-only">My Bar</h1>
        {body}
        <AccountFooter />
      </div>
    </ContentWrapper>
  );
}
