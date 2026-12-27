import { Fragment, useEffect, useRef, useState } from 'react';
import { kindHeading, sortWhiskeys } from '../../../utils/barShelf';
import { WHISKEY_FILTER_KEYS } from '../../../data/barShelf';
import styles from './BarToolbar.module.scss';

export const NO_PLACE = '__none';

const STATE_FILTERS = [
  ['all', 'All'],
  ['open', 'Open'],
  ['sealed', 'Sealed'],
  ['low', 'Running low'],
];

function KindFilter({ products, total, value, onChange }) {
  const counts = new Map();
  const groups = [];
  products.forEach(({ kind, bottles }) => {
    const heading = kindHeading(kind);
    counts.set(heading.id, (counts.get(heading.id) || 0) + bottles.length);
    let group = groups.find((entry) => entry.id === kind.groupId);
    if (!group) {
      group = { id: kind.groupId, title: kind.groupTitle, count: 0, kinds: [], headings: [] };
      groups.push(group);
    }
    group.count += bottles.length;
    if (!group.kinds.includes(kind)) group.kinds.push(kind);
    if (!group.headings.some((entry) => entry.id === heading.id)) group.headings.push(heading);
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
            {group.headings.length > 1 && (
              <option value={`group:${group.id}`}>
                All {group.title.toLowerCase()} ({group.count})
              </option>
            )}
            {group.kinds.some((kind) => kind.key === whiskeys[0]) && whiskeys.length > 1 && (
              <option value="whiskeys">All whiskeys ({whiskeyTotal})</option>
            )}
            {[
              ...sortWhiskeys(group.kinds.filter((kind) => whiskeys.includes(kind.key))).map(kindHeading),
              ...group.headings.filter((heading) => !whiskeys.includes(heading.id)),
            ].map((heading) => (
              <option key={heading.id} value={heading.id}>
                {heading.title} ({counts.get(heading.id)})
              </option>
            ))}
          </Fragment>
        ))}
      </select>
    </label>
  );
}

export default function BarToolbar({
  search,
  onSearch,
  filters,
  onFilter,
  onReset,
  products,
  bottles,
  locations,
  onEditLocations,
  jumps,
  onJump,
}) {
  const [showControls, setShowControls] = useState(false);
  const controlsRef = useRef(null);

  useEffect(() => {
    if (!showControls) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setShowControls(false);
    };
    const onPointer = (event) => {
      if (!controlsRef.current?.contains(event.target)) setShowControls(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [showControls]);

  const someUnplaced = locations.length > 0 && bottles.some((bottle) => !bottle.location);
  const activeControls = [
    filters.state !== 'all',
    filters.kind !== 'all',
    filters.place !== 'all',
    filters.sort !== 'kind',
  ].filter(Boolean).length;

  return (
    <div className={styles.tools}>
      <div className={styles.finder}>
        <input
          type="search"
          value={search}
          placeholder="Search"
          aria-label="Search my bottles"
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>

      {jumps.length > 0 && (
        <div className={styles.jump}>
          <select
            value=""
            aria-label="Jump to a kind of bottle"
            onChange={(event) => {
              if (event.target.value) onJump(event.target.value);
            }}
          >
            <option value="">Jump to</option>
            {jumps.map((group) => (
              <optgroup key={group.title} label={group.title}>
                {group.headings.map((heading) => (
                  <option key={heading.id} value={heading.id}>
                    {heading.title} ({heading.count})
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="recipes">Recipes for my bar</option>
          </select>
        </div>
      )}

      <div ref={controlsRef} className={styles['controls-wrap']}>
        <button
          type="button"
          className={styles['controls-toggle']}
          aria-expanded={showControls}
          onClick={() => setShowControls(!showControls)}
        >
          <span>
            Filter<span className={styles.long}> and sort</span>
            {activeControls > 0 && ` (${activeControls})`}
          </span>
        </button>
        {showControls && (
          <div className={styles.controls}>
            <KindFilter
              products={products}
              total={bottles.length}
              value={filters.kind}
              onChange={(value) => onFilter('kind', value)}
            />
            {locations.length > 0 && (
              <label>
                Where
                <select value={filters.place} onChange={(event) => onFilter('place', event.target.value)}>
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
                  onEditLocations();
                }}
              >
                Edit locations
              </button>
            )}
            <label>
              Sort
              <select value={filters.sort} onChange={(event) => onFilter('sort', event.target.value)}>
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
                  className="button-toggle"
                  aria-pressed={filters.state === value}
                  onClick={() => onFilter('state', value)}
                >
                  {label}
                </button>
              ))}
            </div>
            {activeControls > 0 && (
              <button type="button" className={styles.reset} onClick={onReset}>
                Reset
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
