import { Fragment, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import ContentWrapper from '../../components/ContentWrapper.js';
import AccountFooter from '../../components/Account/AccountFooter/AccountFooter';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import BarToolbar, { NO_PLACE } from '../../components/Account/BarToolbar/BarToolbar';
import ShelfViewBar from '../../components/Account/ShelfViewBar/ShelfViewBar';
import BarRecipes from '../../components/Account/BarRecipes/BarRecipes';
import BarPills from '../../components/Account/BarPills/BarPills';
import ShoppingList from '../../components/Account/ShoppingList/ShoppingList';
import AddBottleForm from '../../components/Account/Bottles/AddBottleForm';
import BottleShelf from '../../components/Account/Bottles/BottleShelf';
import ProductCard, { ProductRow, UndoButton } from '../../components/Account/Bottles/BottleRows';
import DeviceMerge from '../../components/Account/Bottles/DeviceMerge';
import LocationManager from '../../components/Account/Bottles/LocationManager';
import FirstSteps, { StaplesPrompt, STEP_BOTTLES } from '../../components/Account/FirstSteps/FirstSteps';
import { BadgeEarned, BadgeList, BadgeRow, BadgeToast } from '../../components/Account/Badges/Badges';
import { badgeProgress, readSeenBadges, saveSeenBadges } from '../../utils/barBadges';
import ShareBar from '../../components/Account/ShareBar/ShareBar';
import Modal from '../../components/Modal/Modal';
import { GET_ALL_RECIPE_BAR_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import loadBarItems from '../../utils/loadBarItems';
import { bottleUnlockRecipes, pantryShoppingList, rankBarMatches } from '../../utils/matchRecipesToBar';
import { recipesWithBarNeeds } from '../../utils/recipeBarNeeds';
import groupBarItems from '../../utils/barItems';
import {
  groupProducts,
  isLow,
  kindHeading,
  looseText,
  normalizeText,
  shelfKeys,
  shortName,
  splitBarGroups,
} from '../../utils/barShelf';
import { STARTER_KEYS, WHISKEY_FILTER_KEYS } from '../../data/barShelf';
import { BOTTLE_FAMILIES, THC_KEYS } from '../../data/barIngredientRules';
import { downloadBarCsv } from '../../utils/exportBar';
import {
  accountsEnabled,
  ACCOUNT_BOTTLES_MAX,
  DEVICE_BOTTLES_MAX,
  addBottles,
  canAddBottles,
  changeLocation,
  editBottles,
  dismissSessionLost,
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
  const shopLinks = Object.fromEntries(
    barItems.filter((item) => item.product?.AmazonLink).map((item) => [item.key, item.product.AmazonLink]),
  );

  return {
    props: {
      barGroups: groupBarItems(barItems),
      recipes: recipesWithBarNeeds(recipes, barItems),
      shopLinks,
    },
  };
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

const VIEW_KEY = 'cu-bar-view';
const VIEWS = ['shelf', 'list'];
const SORTS = ['kind', 'name', 'low'];

const STATES = ['all', 'open', 'sealed', 'low'];

function savedView() {
  const phone = typeof window !== 'undefined' && window.matchMedia('(max-width: 599px)').matches;
  const fresh = { view: null, sort: 'kind', state: 'all', kind: 'all', place: 'all', phone };
  try {
    const saved = JSON.parse(window.localStorage.getItem(VIEW_KEY)) || {};
    return {
      view: VIEWS.includes(saved.view) ? saved.view : null,
      sort: SORTS.includes(saved.sort) ? saved.sort : 'kind',
      state: STATES.includes(saved.state) ? saved.state : 'all',
      kind: typeof saved.kind === 'string' ? saved.kind : 'all',
      place: typeof saved.place === 'string' ? saved.place : 'all',
      phone,
    };
  } catch {
    return fresh;
  }
}

function saveView({ view, sort, state, kind, place }) {
  try {
    window.localStorage.setItem(VIEW_KEY, JSON.stringify({ view, sort, state, kind, place }));
  } catch {
    return;
  }
}

const matchesState = (bottle, filter) =>
  filter === 'all' ||
  (filter === 'open' && !bottle.sealed) ||
  (filter === 'sealed' && bottle.sealed) ||
  (filter === 'low' && isLow(bottle));

function matchesKind(kind, kindFilter) {
  if (kindFilter === 'all') return true;
  if (kindFilter === 'whiskeys') return WHISKEY_FILTER_KEYS.includes(kind.key);
  if (kindFilter.startsWith('group:')) return kind.groupId === kindFilter.slice(6);
  return kindHeading(kind).id === kindFilter;
}

function validKindFilter(products, kindFilter) {
  if (kindFilter === 'all') return true;
  const owned = new Set(products.map((product) => kindHeading(product.kind).id));
  if (kindFilter === 'whiskeys') return WHISKEY_FILTER_KEYS.filter((key) => owned.has(key)).length > 1;
  if (kindFilter.startsWith('group:')) {
    const inGroup = products.filter((product) => product.kind.groupId === kindFilter.slice(6));
    return new Set(inGroup.map((product) => kindHeading(product.kind).id)).size > 1;
  }
  return owned.has(kindFilter);
}

const FAMILY_NAMES = ['Any whiskey', 'Any tequila', 'Any rum'];
const STAPLES_SHOWN = 6;
const STAPLES_ENOUGH = 3;

function recipeStart(recipe, kindByKey, ownedKeys) {
  if (!recipe?.barNeeds) return null;
  const rows = recipe.barNeeds
    .map((keys) => {
      const family = BOTTLE_FAMILIES.findIndex((members) => members.includes(keys[0]) && keys.length >= members.length);
      const names = keys.map((key) => kindByKey.get(key)?.name).filter(Boolean);
      if (names.length === 0) return null;
      return {
        id: keys.join(),
        name: family === -1 ? names.slice(0, 2).join(' or ') : FAMILY_NAMES[family],
        kindKey: family === -1 ? keys[0] : null,
        have: keys.some((key) => ownedKeys.includes(key)),
      };
    })
    .filter(Boolean);
  return rows.length > 0 ? { title: recipe.title, slug: recipe.recipeUrlSlug, rows } : null;
}

function BarBody({ bar, bottles, barError, barGroups, recipes, shopLinks, signedOut, firstName }) {
  const { tickGroups, kinds, kindByKey } = splitBarGroups(barGroups);
  const tickItems = tickGroups.flatMap((group) => group.items);
  const onHandCount = tickItems.filter((item) => bar[item.key] !== undefined).length;

  const [form, setForm] = useState(null);
  const [choice, setChoice] = useState(savedView);
  const { sort, state: stateFilter, kind: chosenKind, place: chosenPlace } = choice;
  const view = choice.view || (choice.phone ? 'list' : 'shelf');
  const choose = (patch) =>
    setChoice((current) => {
      const next = { ...current, ...patch };
      saveView(next);
      return next;
    });
  const setView = (next) => choose({ view: next });
  const setSort = (next) => choose({ sort: next });
  const setStateFilter = (next) => choose({ state: next });
  const setKindFilter = (next) => choose({ kind: next });
  const setPlaceFilter = (next) => choose({ place: next });
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [editingOnHand, setEditingOnHand] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const recipesRef = useRef(null);
  const [removed, setRemoved] = useState(null);
  const [addLocation, setAddLocation] = useState('');
  const [managingPlaces, setManagingPlaces] = useState(false);
  const [deviceFull, setDeviceFull] = useState(false);
  const [notice, setNotice] = useState(null);
  const [crossedOff, setCrossedOff] = useState([]);
  const router = useRouter();
  const [newBadge, setNewBadge] = useState(null);
  const [showBadges, setShowBadges] = useState(false);
  const closeForm = () => {
    setForm(null);
    setNotice(null);
  };

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!newBadge) return undefined;
    const timer = window.setTimeout(() => setNewBadge(null), 10000);
    return () => window.clearTimeout(timer);
  }, [newBadge]);

  useEffect(() => {
    if (!removed) return undefined;
    const timer = window.setTimeout(() => setRemoved(null), 12000);
    return () => window.clearTimeout(timer);
  }, [removed]);

  const ownedKeys = shelfKeys(bottles, kindByKey);
  const tickNames = new Map(tickItems.map((item) => [item.key, shortName(item.name).toLowerCase()]));
  const matches = rankBarMatches(ownedKeys, recipes, bar, tickNames);
  const readyCount = matches.filter(({ needed }) => needed.length === 0).length;
  const unlocks = bottleUnlockRecipes(ownedKeys, recipes);
  const familyOf = (key) => BOTTLE_FAMILIES.find((family) => family.includes(key));
  const hasThc = ownedKeys.some((key) => THC_KEYS.includes(key));
  const oneBottleAway = kinds
    .filter((kind) => unlocks[kind.key] && (hasThc || !THC_KEYS.includes(kind.key)))
    .sort((a, b) => unlocks[b.key].length - unlocks[a.key].length)
    .filter((kind, index, sorted) => {
      const family = familyOf(kind.key);
      return !family || !sorted.slice(0, index).some((earlier) => family.includes(earlier.key));
    })
    .map((kind) => ({ key: kind.key, name: kind.fullName || kind.name, recipes: unlocks[kind.key] }));
  const barBeforeCrossingOff = Object.fromEntries(Object.entries(bar).filter(([key]) => !crossedOff.includes(key)));
  const pantry = pantryShoppingList(ownedKeys, recipes, barBeforeCrossingOff).map((item) => ({
    ...item,
    name: shortName(tickItems.find((tick) => tick.key === item.key)?.name || item.key),
    done: bar[item.key] !== undefined,
  }));
  const tickFromList = (key, have) => {
    setCrossedOff((current) => (have ? [...current, key] : current.filter((crossed) => crossed !== key)));
    setBarItem(key, have);
  };

  const fromSlug = typeof router.query.from === 'string' ? router.query.from : null;
  const fromRecipe = fromSlug
    ? recipeStart(
        recipes.find((recipe) => recipe.recipeUrlSlug === fromSlug),
        kindByKey,
        ownedKeys,
      )
    : null;
  const seen = Number(router.query.seen);
  const seenCount = Number.isInteger(seen) && seen > 0 && seen < 1000 ? seen : null;
  const starters = STARTER_KEYS.map((key) => kindByKey.get(key)).filter(Boolean);
  const badges = badgeProgress({ bottles: bottles.length, recipes: matches.length });
  const earnedIds = badges.filter((badge) => badge.earned).map((badge) => badge.id);
  const [seenBadges, setSeenBadges] = useState(() => readSeenBadges() ?? earnedIds);
  const freshBadges = earnedIds.filter((id) => !seenBadges.includes(id));
  if (freshBadges.length > 0) {
    setSeenBadges([...seenBadges, ...freshBadges]);
    setNewBadge({ id: freshBadges.at(-1), more: freshBadges.length - 1 });
  }

  useEffect(() => {
    saveSeenBadges(seenBadges);
  }, [seenBadges]);

  const earnedBadge = newBadge && badges.find((badge) => badge.id === newBadge.id);
  const staples =
    bottles.length > 0 && onHandCount < STAPLES_ENOUGH
      ? pantry
          .filter((item) => !item.done)
          .sort((a, b) => b.inRecipes - a.inRecipes)
          .slice(0, STAPLES_SHOWN)
      : [];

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
  const matchesSearch = (product) =>
    !wanted ||
    looseText(product.name).includes(wanted) ||
    looseText(product.kind.name).includes(wanted) ||
    product.bottles.some((bottle) => looseText(bottle.location || '').includes(wanted));
  const filtered = stateFilter !== 'all' || kindFilter !== 'all' || placeFilter !== 'all';
  const found = wanted ? products.filter(matchesSearch) : [];
  const foundCount = found.reduce((sum, product) => sum + product.bottles.length, 0);
  const shown = products
    .filter((product) => matchesKind(product.kind, kindFilter) && matchesSearch(product))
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

  const filterSetters = { kind: setKindFilter, place: setPlaceFilter, sort: setSort, state: setStateFilter };
  const seeRecipes = () => {
    recipesRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    recipesRef.current?.focus({ preventScroll: true });
  };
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
  const shownCount = shown.reduce((sum, product) => sum + product.bottles.length, 0);
  const openCount = bottles.filter((bottle) => !bottle.sealed).length;
  const lowCount = bottles.filter(isLow).length;
  const selected = selectedId && products.find((product) => product.id === selectedId);
  const listGroups = [];
  shown.forEach((product) => {
    const heading = sort === 'kind' ? kindHeading(product.kind) : null;
    const last = listGroups[listGroups.length - 1];
    if (last && last.heading?.id === heading?.id) last.products.push(product);
    else listGroups.push({ heading, products: [product] });
  });

  const jumps = [];
  if (sort === 'kind' && listGroups.length > 3) {
    listGroups.forEach(({ heading, products: members }) => {
      const title = members[0].kind.groupTitle;
      const last = jumps[jumps.length - 1];
      const entry = { ...heading, count: members.reduce((sum, product) => sum + product.bottles.length, 0) };
      if (last && last.title === title) last.headings.push(entry);
      else jumps.push({ title, headings: [entry] });
    });
  }
  const shelfSectionRef = useRef(null);
  const jumpTo = (id) => {
    if (id === 'recipes') {
      seeRecipes();
      return;
    }
    const target = [...(shelfSectionRef.current?.querySelectorAll('[data-jump]') || [])].find(
      (element) => element.dataset.jump === id,
    );
    target?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const panelOpen = Boolean(selected) && view === 'shelf' && shown.length > 0;
  const undoRemove = () => {
    const stayInPanel = panelOpen;
    addBottles([removed]);
    setRemoved(null);
    window.setTimeout(() => {
      const panelHeading = shelfSectionRef.current?.querySelector('[role="region"] h3');
      if (stayInPanel && panelHeading) panelHeading.focus({ preventScroll: true });
      else addButtonRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  const headingRef = useRef(null);
  const addButtonRef = useRef(null);
  function openForm(preset) {
    setForm((current) => ({ id: (current?.id || 0) + 1, preset }));
  }

  function closePanel() {
    const id = selectedId;
    setSelectedId(null);
    window.setTimeout(() => {
      [...document.querySelectorAll('[data-product]')].find((element) => element.dataset.product === id)?.focus();
    }, 0);
  }

  useEffect(() => {
    if (!selectedId || view !== 'shelf') return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      const id = selectedId;
      setSelectedId(null);
      window.setTimeout(() => {
        [...document.querySelectorAll('[data-product]')].find((element) => element.dataset.product === id)?.focus();
      }, 0);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedId, view]);

  function showEverything() {
    setStateFilter('all');
    setKindFilter('all');
    setSearch('');
  }

  function clearFilters() {
    setStateFilter('all');
    setKindFilter('all');
    setPlaceFilter('all');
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
      const nextId = `${kind ? kind.key : 'other'}|${normalizeText(cleaned)}`;
      if (wasSelected) setSelectedId(nextId);
      if (view === 'list') {
        window.setTimeout(() => {
          shelfSectionRef.current
            ?.querySelector(`[aria-controls="bottle-row-${nextId.replace(/[^a-z0-9]+/gi, '-')}"]`)
            ?.focus({ preventScroll: true });
        }, 60);
      }
      editBottles(ids, { name: cleaned, key: key === product.kind.key ? undefined : key }).then((saved) => {
        if (!saved && wasSelected) setSelectedId(product.id);
      });
    },
    onRemove: (id) => {
      const bottle = bottles.find((entry) => entry.id === id);
      if (bottle) setRemoved({ ...bottle });
      const owner = products.find((product) => product.bottles.some((entry) => entry.id === id));
      if (owner && owner.bottles.length === 1 && selectedId === owner.id) setSelectedId(null);
      removeBottle(id).then((gone) => {
        if (!gone) setRemoved((current) => (current?.id === id ? null : current));
      });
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
          {signedOut
            ? `This device can keep ${DEVICE_BOTTLES_MAX} bottles. Sign in to add more.`
            : `My Bar can keep ${ACCOUNT_BOTTLES_MAX.toLocaleString('en-US')} bottles, and yours is full.`}
        </p>
      )}

      {bottles.length < STEP_BOTTLES && (
        <FirstSteps
          bottleCount={bottles.length}
          onHandCount={onHandCount}
          matchCount={matches.length}
          readyCount={readyCount}
          starters={starters}
          ownedKeys={ownedKeys}
          fromRecipe={fromRecipe}
          seenCount={seenCount}
          onFind={() => openForm(null)}
          onPickKind={(kindKey) => openForm(kindKey ? { kindKey } : null)}
        />
      )}

      {bottles.length >= STEP_BOTTLES && <BadgeRow badges={badges} onSeeAll={() => setShowBadges(true)} />}

      {showBadges && (
        <Modal wide title="Badges" doneLabel="Done" onClose={() => setShowBadges(false)}>
          <BadgeList badges={badges} />
        </Modal>
      )}

      {staples.length > 0 && (
        <StaplesPrompt
          items={staples}
          matchCount={matches.length}
          readyCount={readyCount}
          onTick={(key) => setBarItem(key, true)}
        />
      )}

      <section ref={shelfSectionRef} className={styles.summary}>
        <div>
          <div ref={headingRef} className={`${styles['summary-heading']} ${styles['shelf-heading']}`}>
            <h2 className={styles.heading}>On my shelf ({bottles.length})</h2>
            <button
              ref={addButtonRef}
              type="button"
              className={`button-primary ${styles.add}`}
              aria-label="Add a bottle"
              aria-haspopup="dialog"
              onClick={() => openForm(null)}
            >
              <span className={styles.plus} aria-hidden="true">
                +
              </span>
              <span>
                Add<span className={styles['add-more']}> a bottle</span>
              </span>
            </button>
            {bottles.length > 0 && <ShareBar suggestedHandle={firstName} signedOut={signedOut} />}
          </div>

          {form && (
            <Modal
              title="Add a bottle"
              onClose={closeForm}
              toast={
                (notice || earnedBadge) && {
                  id: notice ? notice.id : earnedBadge.id,
                  onDismiss: () => {
                    setNotice(null);
                    setNewBadge(null);
                  },
                  content: !notice ? (
                    <BadgeEarned badge={earnedBadge} more={newBadge.more} />
                  ) : (
                    <>
                      {notice.text}{' '}
                      {matches.length > notice.before &&
                        `That's ${matches.length - notice.before} more ${matches.length - notice.before === 1 ? 'recipe that matches' : 'recipes that match'} your bottles. `}
                      {matches.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            closeForm();
                            window.setTimeout(seeRecipes, 0);
                          }}
                        >
                          See all {matches.length}
                        </button>
                      )}
                      {earnedBadge && <BadgeEarned after badge={earnedBadge} more={newBadge.more} />}
                    </>
                  ),
                }
              }
            >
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
                onNotice={(added) => setNotice({ ...added, id: Date.now() })}
                recipeKeys={recipeKeys}
                tickItems={tickItems}
                bar={bar}
                onTick={(key) => setBarItem(key, true)}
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
                onClose={closeForm}
              />
            </Modal>
          )}
        </div>

        {bottles.length > 0 && (
          <>
            <p className={styles.stats}>
              {statLink('open', openCount, 'open')}, {statLink('sealed', bottles.length - openCount, 'sealed')}, and{' '}
              {statLink('low', lowCount, 'running low')}.
              {matches.length > 0 && (
                <>
                  {' '}
                  {readyCount > 0 ? 'You can make ' : ''}
                  <button type="button" className={styles.stat} onClick={seeRecipes}>
                    <strong>{readyCount || matches.length}</strong>{' '}
                    {(readyCount || matches.length) === 1 ? 'recipe' : 'recipes'}
                  </button>
                  {readyCount === 0 &&
                    ` ${matches.length === 1 ? 'matches' : 'match'} your bottles, with a few extras to pick up.`}
                  {readyCount > 0 && readyCount === matches.length && ' right now.'}
                  {readyCount > 0 &&
                    readyCount < matches.length &&
                    ` right now, and ${matches.length - readyCount} more with a few extras.`}
                </>
              )}
              {shownCount !== bottles.length && (
                <>
                  {' '}
                  Showing <strong>{shownCount}</strong> {shownCount === 1 ? 'bottle' : 'bottles'}.
                </>
              )}
            </p>

            <div className={styles.sticky}>
              <BarToolbar
                jumps={jumps}
                onJump={jumpTo}
                search={search}
                onSearch={(value) => {
                  setSelectedId(null);
                  setSearch(value);
                }}
                filters={{ kind: kindFilter, place: placeFilter, sort, state: stateFilter }}
                onFilter={(name, value) => {
                  if (name !== 'sort') setSelectedId(null);
                  filterSetters[name](value);
                }}
                onReset={() => {
                  setStateFilter('all');
                  setKindFilter('all');
                  setPlaceFilter('all');
                  setSort('kind');
                }}
                products={products}
                bottles={bottles}
                locations={locations}
                onEditLocations={() => setManagingPlaces(true)}
              />
            </div>

            <ShelfViewBar
              view={view}
              onView={(next) => {
                if (next !== view) setSelectedId(null);
                setView(next);
              }}
              joined={shown.length > 0}
              showHelp={showHelp}
              onHelp={setShowHelp}
            />

            {shown.length === 0 && (
              <p className={styles.empty} role="status">
                {wanted && filtered && foundCount > 0
                  ? `Nothing in these filters matches "${search.trim()}", but ${foundCount} ${foundCount === 1 ? 'bottle' : 'bottles'} in the rest of your bar ${foundCount === 1 ? 'does' : 'do'}.`
                  : 'No bottles match.'}{' '}
                {filtered && (
                  <button type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}{' '}
                {wanted && (
                  <button type="button" onClick={() => setSearch('')}>
                    Clear search
                  </button>
                )}
              </p>
            )}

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
                  <ProductCard
                    key={selected.id}
                    panel
                    product={selected}
                    onClose={closePanel}
                    undo={removed && { id: removed.id, name: removed.name, onUndo: undoRemove }}
                    {...cardActions}
                  />
                )}
              </>
            )}

            {shown.length > 0 && view === 'list' && (
              <div className={styles.cards}>
                {listGroups.map((group) => (
                  <Fragment key={group.heading ? group.heading.id : 'all'}>
                    {group.heading && (
                      <h3 className={styles['kind-heading']} data-jump={group.heading.id}>
                        {group.heading.title}
                        <span>{group.products.length}</span>
                      </h3>
                    )}
                    <div className={styles['kind-box']}>
                      {group.products.map((product) => (
                        <ProductRow
                          key={product.id}
                          product={product}
                          hideKind={Boolean(group.heading)}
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
        <section className={styles['on-hand']}>
          <div className={styles['summary-heading']}>
            <h2 className={styles.heading}>Also on hand{onHandCount > 0 && ` (${onHandCount})`}</h2>
            <button
              type="button"
              className="button-secondary"
              aria-haspopup="dialog"
              onClick={() => setEditingOnHand(true)}
            >
              Edit
            </button>
          </div>
          <p>Syrups, juices, and mixers. Just check off what you keep around.</p>
          <BarPills items={tickItems} bar={bar} onRemove={(key) => setBarItem(key, false)} />
          {onHandCount === 0 && <p>Nothing checked off yet.</p>}
          {editingOnHand && (
            <Modal wide title="Also on hand" doneLabel="Done" onClose={() => setEditingOnHand(false)}>
              <p className={styles['modal-intro']}>Check off the syrups, juices, and mixers you keep around.</p>
              <Checklist groups={tickGroups} bar={bar} />
            </Modal>
          )}
        </section>
      </div>

      {bottles.length > 0 && (oneBottleAway.length > 0 || pantry.length > 0) && (
        <ShoppingList
          summary={`${bottles.length} ${bottles.length === 1 ? 'bottle' : 'bottles'} on your shelf ${bottles.length === 1 ? 'makes' : 'make'} ${matches.length} ${matches.length === 1 ? 'recipe' : 'recipes'}. ${readyCount} need nothing else.`}
          bottles={oneBottleAway}
          pantry={pantry}
          links={shopLinks}
          onAddBottle={(kindKey) => openForm({ kindKey })}
          onTick={tickFromList}
        />
      )}

      <BarRecipes headingRef={recipesRef} matches={matches} kinds={kinds} ownedKeys={ownedKeys} />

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

      {earnedBadge && !form && !showBadges && (
        <BadgeToast
          badge={earnedBadge}
          more={newBadge.more}
          onDismiss={() => setNewBadge(null)}
          onSeeAll={() => {
            setNewBadge(null);
            setShowBadges(true);
          }}
        />
      )}

      {removed && !panelOpen && (
        <p key={removed.id} className={styles.undo} role="status">
          Removed {removed.name}.
          <UndoButton onUndo={undoRemove} />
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

export default function MyBar({ recipes, barGroups, shopLinks }) {
  const { status, bar, bottles, barError, bottlesError, firstName, sessionLost, deviceMerge, bottlesLeftOut } =
    useAccount();
  const [mergeLater, setMergeLater] = useState(false);

  let body;
  if (!accountsEnabled) {
    body = <p>Accounts aren&apos;t available right now.</p>;
  } else if (barGroups.length === 0) {
    // The checklist couldn't be read from Strapi when the site was built.
    body = <p>My Bar isn&apos;t available right now. Check back soon.</p>;
  } else if ((status !== 'signedIn' && status !== 'signedOut') || !bar || !bottles) {
    body = <p role="status">Loading your bar...</p>;
  } else if (status === 'signedOut' && sessionLost === 'ended') {
    body = (
      <>
        <p className={styles.error} role="alert">
          You&apos;ve been signed out. Your bottles are still saved on your account. Sign in to see your bar.
        </p>
        <p>
          <button type="button" onClick={() => openSignIn({ trigger: 'retry' })}>
            Sign in
          </button>{' '}
          <button type="button" onClick={dismissSessionLost}>
            Stay signed out
          </button>
        </p>
      </>
    );
  } else if (status === 'signedOut' && sessionLost) {
    body = (
      <>
        <p className={styles.error} role="alert">
          We couldn&apos;t reach your account, so your bar isn&apos;t showing. Your bottles are still saved. Check your
          connection and try again.
        </p>
        <p>
          <button type="button" onClick={() => window.location.reload()}>
            Try again
          </button>
        </p>
      </>
    );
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
        {status === 'signedOut' && (bottles.length > 0 || Object.keys(bar).length > 0) && (
          <p className={styles.notice}>
            Your bar is saved on this device.{' '}
            <button type="button" onClick={() => openSignIn({ trigger: 'my_bar_notice' })}>
              Sign in
            </button>{' '}
            to keep it and use it anywhere.
          </p>
        )}
        {deviceMerge && mergeLater && (
          <p className={styles.notice}>
            This device still has {deviceMerge.count} {deviceMerge.count === 1 ? 'bottle' : 'bottles'} that{' '}
            {deviceMerge.count === 1 ? "isn't" : "aren't"} in your account.{' '}
            <button type="button" onClick={() => setMergeLater(false)}>
              Decide now
            </button>
          </p>
        )}
        {deviceMerge && !mergeLater && bottles && (
          <DeviceMerge merge={deviceMerge} accountCount={bottles.length} onLater={() => setMergeLater(true)} />
        )}
        {bottlesLeftOut > 0 && (
          <p className={styles.error} role="alert">
            My Bar can keep {ACCOUNT_BOTTLES_MAX.toLocaleString('en-US')} bottles, so {bottlesLeftOut} from this device{' '}
            {bottlesLeftOut === 1 ? "wasn't" : "weren't"} added. {bottlesLeftOut === 1 ? "It's" : "They're"} still saved
            on this device.
          </p>
        )}
        {/* Keyed so signing out starts again from the top, on this browser's bar. */}
        <BarBody
          key={status}
          bar={bar}
          bottles={bottles}
          barError={barError}
          barGroups={barGroups}
          recipes={recipes}
          shopLinks={shopLinks}
          signedOut={status === 'signedOut'}
          firstName={firstName}
        />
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

      <div className={`constrained-content ${styles.page}`}>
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
