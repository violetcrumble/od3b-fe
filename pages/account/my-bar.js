import { Fragment, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import BarPills from '../../components/Account/BarPills/BarPills';
import AddBottleForm from '../../components/Account/Bottles/AddBottleForm';
import BottleShelf from '../../components/Account/Bottles/BottleShelf';
import ProductCard, { ProductRow } from '../../components/Account/Bottles/BottleRows';
import LocationManager from '../../components/Account/Bottles/LocationManager';
import { GET_ALL_RECIPE_BAR_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import loadBarItems from '../../utils/loadBarItems';
import matchRecipesToBar, { bottleUnlocks } from '../../utils/matchRecipesToBar';
import { recipesWithBarNeeds } from '../../utils/recipeBarNeeds';
import groupBarItems from '../../utils/barItems';
import {
  groupProducts,
  isLow,
  kindGroups,
  looseText,
  normalizeText,
  shelfKeys,
  shortName,
  sortWhiskeys,
  splitBarGroups,
} from '../../utils/barShelf';
import { WHISKEY_FILTER_KEYS, kindLabel } from '../../data/barShelf';
import { BOTTLE_FAMILIES } from '../../data/barIngredientRules';
import { downloadBarCsv } from '../../utils/exportBar';
import {
  accountsEnabled,
  DEVICE_BOTTLES_MAX,
  addBottles,
  canAddBottles,
  changeLocation,
  editBottles,
  openSignIn,
  reloadBottles,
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

const RECIPE_PREVIEW = 6;
const NO_PLACE = '__none';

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

function validKindFilter(products, kindFilter) {
  if (kindFilter === 'all') return true;
  const owned = new Set(products.map((product) => product.kind.key));
  if (kindFilter === 'whiskeys') return WHISKEY_FILTER_KEYS.filter((key) => owned.has(key)).length > 1;
  if (kindFilter.startsWith('group:')) {
    const inGroup = products.filter((product) => product.kind.groupId === kindFilter.slice(6));
    return new Set(inGroup.map((product) => product.kind.key)).size > 1;
  }
  return owned.has(kindFilter);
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
            {[
              ...sortWhiskeys(group.kinds.filter((kind) => whiskeys.includes(kind.key))),
              ...group.kinds.filter((kind) => !whiskeys.includes(kind.key)),
            ].map((kind) => (
              <option key={kind.key} value={kind.key}>
                {kindLabel(kind)} ({counts.get(kind.key)})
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
  const [chosenKind, setKindFilter] = useState('all');
  const [sort, setSort] = useState('kind');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [editingOnHand, setEditingOnHand] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAllRecipes, setShowAllRecipes] = useState(false);
  const [recipeKindFilter, setRecipeKindFilter] = useState('all');
  const recipesRef = useRef(null);
  const [removed, setRemoved] = useState(null);
  const [chosenPlace, setPlaceFilter] = useState('all');
  const [addLocation, setAddLocation] = useState('');
  const [managingPlaces, setManagingPlaces] = useState(false);
  const [deviceFull, setDeviceFull] = useState(false);

  useEffect(() => {
    if (!removed) return undefined;
    const timer = window.setTimeout(() => setRemoved(null), 12000);
    return () => window.clearTimeout(timer);
  }, [removed]);

  const ownedKeys = shelfKeys(bottles, kindByKey);
  const tickNames = new Map(tickItems.map((item) => [item.key, shortName(item.name).toLowerCase()]));
  const stillNeeded = (recipe) =>
    (recipe.extras || [])
      .filter((extra) => !extra.key || bar[extra.key] === undefined)
      .map((extra) => (extra.key ? tickNames.get(extra.key) || extra.key : extra.name));
  const matches = matchRecipesToBar(ownedKeys, recipes)
    .map((recipe) => ({ recipe, needed: stillNeeded(recipe) }))
    .sort((a, b) => a.needed.length - b.needed.length);
  const recipeKinds = kinds.filter(
    (kind) =>
      ownedKeys.includes(kind.key) &&
      matches.some(({ recipe }) => recipe.barNeeds.some((keys) => keys.includes(kind.key))),
  );
  const recipeKind = recipeKinds.some((kind) => kind.key === recipeKindFilter) ? recipeKindFilter : 'all';
  const shownMatches =
    recipeKind === 'all'
      ? matches
      : matches.filter(({ recipe }) => recipe.barNeeds.some((keys) => keys.includes(recipeKind)));
  const unlocks = bottleUnlocks(ownedKeys, recipes);
  const familyOf = (key) => BOTTLE_FAMILIES.find((family) => family.includes(key));
  const oneBottleAway = kinds
    .filter((kind) => unlocks[kind.key])
    .sort((a, b) => unlocks[b.key] - unlocks[a.key])
    .filter((kind, index, sorted) => {
      const family = familyOf(kind.key);
      return !family || !sorted.slice(0, index).some((earlier) => family.includes(earlier.key));
    })
    .slice(0, 3);

  const products = groupProducts(bottles, kinds, kindByKey);
  const locations = [...new Set(bottles.map((bottle) => bottle.location).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
  const someUnplaced = locations.length > 0 && bottles.some((bottle) => !bottle.location);
  const placeFilter =
    locations.includes(chosenPlace) || (chosenPlace === NO_PLACE && someUnplaced) ? chosenPlace : 'all';
  const matchesPlace = (bottle) =>
    placeFilter === 'all' || (placeFilter === NO_PLACE ? !bottle.location : bottle.location === placeFilter);
  const kindFilter = validKindFilter(products, chosenKind) ? chosenKind : 'all';
  const wanted = looseText(search);
  const shown = products
    .filter(
      (product) =>
        matchesKind(product.kind, kindFilter) &&
        (!wanted ||
          looseText(product.name).includes(wanted) ||
          looseText(product.kind.name).includes(wanted) ||
          product.bottles.some((bottle) => looseText(bottle.location || '').includes(wanted))),
    )
    .map((product) => ({
      ...product,
      allBottles: product.bottles,
      bottles: product.bottles.filter((bottle) => matchesState(bottle, stateFilter) && matchesPlace(bottle)),
    }))
    .filter((product) => product.bottles.length > 0);
  const lowest = (product) =>
    Math.min(101, ...product.bottles.filter((bottle) => !bottle.sealed).map((bottle) => bottle.fill));
  if (sort === 'name') shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'low') shown.sort((a, b) => lowest(a) - lowest(b) || a.name.localeCompare(b.name));

  const seeRecipes = () => recipesRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  const recipeKeys = new Set(recipes.flatMap((recipe) => (recipe.barNeeds || []).flat()));

  const statLink = (value, count, label) => (
    <button
      type="button"
      className={styles.stat}
      aria-pressed={stateFilter === value}
      onClick={() => {
        setSelectedId(null);
        setStateFilter(stateFilter === value ? 'all' : value);
      }}
    >
      <strong>{count}</strong> {label}
    </button>
  );
  const activeControls = [stateFilter !== 'all', kindFilter !== 'all', placeFilter !== 'all', sort !== 'kind'].filter(
    Boolean,
  ).length;
  const shownCount = shown.reduce((sum, product) => sum + product.bottles.length, 0);
  const openCount = bottles.filter((bottle) => !bottle.sealed).length;
  const lowCount = bottles.filter(isLow).length;
  const selected = selectedId && products.find((product) => product.id === selectedId);
  const listGroups = [];
  shown.forEach((product) => {
    const kind = sort === 'kind' ? product.kind : null;
    const last = listGroups[listGroups.length - 1];
    if (last && last.kind?.key === kind?.key) last.products.push(product);
    else listGroups.push({ kind, products: [product] });
  });

  const headingRef = useRef(null);
  const helpRef = useRef(null);
  const controlsRef = useRef(null);

  useEffect(() => {
    if (!showControls) return undefined;
    const floating = () => window.matchMedia('(min-width: 600px)').matches;
    const onKey = (event) => {
      if (event.key === 'Escape' && floating()) setShowControls(false);
    };
    const onPointer = (event) => {
      if (floating() && !controlsRef.current?.contains(event.target)) setShowControls(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [showControls]);

  useEffect(() => {
    if (!showHelp) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setShowHelp(false);
    };
    const onPointer = (event) => {
      if (!helpRef.current?.contains(event.target)) setShowHelp(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [showHelp]);

  function openForm(preset) {
    setForm((current) => ({ id: (current?.id || 0) + 1, preset }));
    headingRef.current?.scrollIntoView({ block: 'start' });
  }

  function closePanel() {
    const id = selectedId;
    setSelectedId(null);
    window.setTimeout(() => {
      [...document.querySelectorAll('[data-product]')].find((element) => element.dataset.product === id)?.focus();
    }, 0);
  }

  function showEverything() {
    setStateFilter('all');
    setKindFilter('all');
    setSearch('');
  }

  const cardActions = {
    locations,
    onManageLocations: () => setManagingPlaces(true),
    onUpdate: updateBottle,
    kinds,
    onEdit: (product, { name, key }) => {
      const cleaned = name.trim().slice(0, 120);
      if (!cleaned) return;
      const kind = kindByKey.get(key);
      const wasSelected = selectedId === product.id;
      const ids = (product.allBottles || product.bottles).map((bottle) => bottle.id);
      if (wasSelected) setSelectedId(`${kind ? kind.key : 'other'}|${normalizeText(cleaned)}`);
      editBottles(ids, { name: cleaned, key: key === product.kind.key ? undefined : key }).then((saved) => {
        if (!saved && wasSelected) setSelectedId(product.id);
      });
    },
    onRemove: (id) => {
      const bottle = bottles.find((entry) => entry.id === id);
      removeBottle(id);
      if (bottle) setRemoved({ ...bottle });
    },
    onAddAnother: (product) => {
      setSelectedId(null);
      openForm({ name: product.name, kindKey: product.kind.key });
    },
  };

  return (
    <>
      {barError && (
        <p className={styles.error} role="alert">
          That last change didn&apos;t save. Check your connection and try again.
        </p>
      )}

      {deviceFull && (
        <p className={styles.error} role="alert">
          This device can keep {DEVICE_BOTTLES_MAX} bottles. Sign in to add more.
        </p>
      )}

      <section className={styles.summary}>
        <div ref={headingRef} className={`${styles['summary-heading']} ${styles['shelf-heading']}`}>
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
            locations={locations}
            location={addLocation}
            onLocation={setAddLocation}
            onManageLocations={() => setManagingPlaces(true)}
            preset={form.preset}
            matchCount={matches.length}
            onSeeRecipes={seeRecipes}
            recipeKeys={recipeKeys}
            onAdd={(entries) => {
              if (!canAddBottles(entries.length)) {
                setDeviceFull(true);
                return false;
              }
              setDeviceFull(false);
              addBottles(entries);
              showEverything();
              return true;
            }}
            onClose={() => setForm(null)}
          />
        )}

        {bottles.length > 0 && (
          <>
            <p className={styles.stats}>
              {statLink('open', openCount, 'open')}, {statLink('sealed', bottles.length - openCount, 'sealed')}, and{' '}
              {statLink('low', lowCount, 'running low')}.
              {matches.length > 0 && (
                <>
                  {' '}
                  You can make{' '}
                  <button type="button" className={styles.stat} onClick={seeRecipes}>
                    <strong>{matches.length}</strong> {matches.length === 1 ? 'recipe' : 'recipes'}
                  </button>
                  .
                </>
              )}
              {shownCount !== bottles.length && (
                <>
                  {' '}
                  Showing <strong>{shownCount}</strong> {shownCount === 1 ? 'bottle' : 'bottles'}.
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
                  onChange={(event) => {
                    setSelectedId(null);
                    setSearch(event.target.value);
                  }}
                />
              </div>

              <div ref={controlsRef} className={styles['controls-wrap']}>
                <button
                  type="button"
                  className={styles['controls-toggle']}
                  aria-expanded={showControls}
                  onClick={() => setShowControls(!showControls)}
                >
                  Filter and sort{activeControls > 0 && ` (${activeControls})`}
                </button>
                {showControls && (
                  <div className={styles.controls}>
                    <KindFilter
                      products={products}
                      total={bottles.length}
                      value={kindFilter}
                      onChange={(value) => {
                        setSelectedId(null);
                        setKindFilter(value);
                      }}
                    />
                    {locations.length > 0 && (
                      <label>
                        Where
                        <select
                          value={placeFilter}
                          onChange={(event) => {
                            setSelectedId(null);
                            setPlaceFilter(event.target.value);
                          }}
                        >
                          <option value="all">Anywhere</option>
                          {locations.map((location) => (
                            <option key={location} value={location}>
                              {location} ({bottles.filter((bottle) => bottle.location === location).length})
                            </option>
                          ))}
                          {someUnplaced && (
                            <option value={NO_PLACE}>
                              No location ({bottles.filter((bottle) => !bottle.location).length})
                            </option>
                          )}
                        </select>
                      </label>
                    )}
                    {locations.length > 0 && (
                      <button
                        type="button"
                        className={styles.reset}
                        onClick={() => {
                          setShowControls(false);
                          setManagingPlaces(true);
                        }}
                      >
                        Edit locations
                      </button>
                    )}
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
                          onClick={() => {
                            setSelectedId(null);
                            setStateFilter(value);
                          }}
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
                          setPlaceFilter('all');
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

            <div className={`${styles['stage-bar']} ${shown.length > 0 ? styles.joined : ''}`}>
              <span ref={helpRef} className={`${styles.help} ${view === 'list' ? styles['help-off'] : ''}`}>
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
                  onSelect={(id, element) => {
                    setShowHelp(false);
                    if (selectedId !== id) element?.scrollIntoView({ block: 'start', behavior: 'smooth' });
                    setSelectedId(selectedId === id ? null : id);
                  }}
                />
                {selected && (
                  <ProductCard key={selected.id} panel product={selected} onClose={closePanel} {...cardActions} />
                )}
              </>
            )}

            {shown.length > 0 && view === 'list' && (
              <div className={styles.cards}>
                {listGroups.map((group) => (
                  <Fragment key={group.kind ? group.kind.key : 'all'}>
                    {group.kind && (
                      <h3 className={styles['kind-heading']}>
                        {kindLabel(group.kind)}
                        <span>{group.products.length}</span>
                      </h3>
                    )}
                    <div className={styles['kind-box']}>
                      {group.products.map((product) => (
                        <ProductRow
                          key={product.id}
                          product={product}
                          hideKind={Boolean(group.kind)}
                          expanded={selectedId === product.id}
                          onToggle={(id) => setSelectedId(selectedId === id ? null : id)}
                          {...cardActions}
                        />
                      ))}
                    </div>
                  </Fragment>
                ))}
              </div>
            )}
          </>
        )}
        {(bottles.length > 0 || onHandCount > 0) && (
          <p className={styles.export}>
            <button type="button" onClick={() => downloadBarCsv({ products, tickGroups, bar })}>
              Download my bar as a spreadsheet
            </button>
          </p>
        )}
      </section>

      <div className={styles.pair}>
        {bottles.length > 0 && oneBottleAway.length > 0 && (
          <section>
            <h2 className={`${styles.heading} ${styles['away-heading']}`}>One bottle away</h2>
            <ul className={styles.away}>
              {oneBottleAway.map((kind) => (
                <li key={kind.key}>
                  <span>
                    {kind.fullName || kind.name}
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
          </section>
        )}

        <section className={styles['on-hand']}>
          <div className={styles['summary-heading']}>
            <h2 className={styles.heading}>Also on hand{onHandCount > 0 && ` (${onHandCount})`}</h2>
            <button
              type="button"
              className={styles.edit}
              aria-expanded={editingOnHand}
              onClick={() => setEditingOnHand(!editingOnHand)}
            >
              {editingOnHand ? 'Done' : 'Edit'}
            </button>
          </div>
          <p>Syrups, juices, and mixers. Just check off what you keep around.</p>
          {editingOnHand ? (
            <Checklist groups={tickGroups} bar={bar} />
          ) : (
            <BarPills items={tickItems} bar={bar} onRemove={(key) => setBarItem(key, false)} />
          )}
          {!editingOnHand && onHandCount === 0 && <p>Nothing checked off yet.</p>}
        </section>
      </div>

      <h2 id="recipes" ref={recipesRef} className={`${styles.heading} ${styles['recipes-heading']}`}>
        Recipes for your bar{matches.length > 0 && ` (${matches.length})`}
      </h2>
      {matches.length === 0 ? (
        <p>
          Add the bottles you have and the recipes you can make show up here. Or{' '}
          <Link href="/cocktail-recipes">browse all cocktail recipes</Link>.
        </p>
      ) : (
        <>
          <p>
            You have the spirits and liqueurs these call for. The ones that need the least else come first. Check off
            what you keep under Also on hand and it drops off these lists. Garnishes aren&apos;t counted, and a bitters
            My Bar doesn&apos;t track shows under Also needs.
          </p>
          {recipeKinds.length > 1 && (
            <label className={styles['recipe-filter']}>
              Made with
              <select value={recipeKind} onChange={(event) => setRecipeKindFilter(event.target.value)}>
                <option value="all">Anything on my shelf ({matches.length})</option>
                {kindGroups(recipeKinds).map((group) => (
                  <optgroup key={group.title} label={group.title}>
                    {group.kinds.map((kind) => (
                      <option key={kind.key} value={kind.key}>
                        {kindLabel(kind)} (
                        {matches.filter(({ recipe }) => recipe.barNeeds.some((keys) => keys.includes(kind.key))).length}
                        )
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
          <div className="listings-3-col">
            {(showAllRecipes ? shownMatches : shownMatches.slice(0, RECIPE_PREVIEW)).map(({ recipe, needed }) => (
              <RecipeListingCard
                key={recipe.recipeUrlSlug}
                recipe={recipe}
                note={needed.length === 0 ? 'You have everything' : `Also needs: ${needed.join(', ')}`}
              />
            ))}
          </div>
          {!showAllRecipes && shownMatches.length > RECIPE_PREVIEW && (
            <p className={styles['more-recipes']}>
              <button type="button" onClick={() => setShowAllRecipes(true)}>
                Show all {shownMatches.length} recipes
              </button>
            </p>
          )}
        </>
      )}

      {managingPlaces && (
        <LocationManager
          locations={locations}
          bottles={bottles}
          onChange={(from, to) => {
            changeLocation(from, to).then((saved) => {
              if (!saved) setAddLocation((current) => (current === to ? from : current));
            });
            if (addLocation === from) setAddLocation(to);
            if (chosenPlace === from) setPlaceFilter(to || 'all');
          }}
          onClose={() => setManagingPlaces(false)}
        />
      )}

      {removed && (
        <p key={removed.id} className={styles.undo} role="status">
          Removed {removed.name}.
          <button
            type="button"
            onClick={() => {
              addBottles([removed]);
              setRemoved(null);
            }}
          >
            Undo
          </button>
        </p>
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
  const { status, bar, bottles, barError, bottlesError } = useAccount();

  let body;
  if (!accountsEnabled) {
    body = <p>Accounts aren&apos;t available right now.</p>;
  } else if (barGroups.length === 0) {
    // The checklist couldn't be read from Strapi when the site was built.
    body = <p>My Bar isn&apos;t available right now. Check back soon.</p>;
  } else if ((status !== 'signedIn' && status !== 'signedOut') || !bar || !bottles) {
    body = <p role="status">Loading your bar...</p>;
  } else if (bottlesError) {
    body = (
      <>
        <p className={styles.error} role="alert">
          We couldn&apos;t load your bottles. They&apos;re still saved. Check your connection and try again.
        </p>
        <p>
          <button type="button" onClick={reloadBottles}>
            Try again
          </button>
        </p>
      </>
    );
  } else {
    body = (
      <>
        {/* Signed out, My Bar still works: the bottles and ticks are kept in this
            browser and join the account at sign-in. */}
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
        <Breadcrumb
          items={[
            status === 'signedOut' ? { name: 'Home', url: '/' } : { name: 'My Account', url: '/account' },
            { name: 'My Bar' },
          ]}
        />
        <h1 className="sr-only">My Bar</h1>
        {body}
        <AccountFooter />
      </div>
    </ContentWrapper>
  );
}
