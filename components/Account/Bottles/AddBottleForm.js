import { useEffect, useId, useRef, useState } from 'react';
import { BOTTLE_SIZES, DEFAULT_SIZE, OTHER_LIQUEUR_KEY, hasSizes, kindLabel, sizeLabel } from '../../../data/barShelf';
import { looseText, normalizeText, kindGroups, kindTag, shortName } from '../../../utils/barShelf';
import { matchKnownName, tidyName } from '../../../utils/bottleNames';
import { EXTRA_WORDS } from '../../../data/barIngredientRules';
import LocationPicker from './LocationPicker';
import styles from './Bottles.module.scss';

const MAX_RESULTS = 8;
const MAX_EACH = 12;

function vocabulary(kinds, bottles, kindByKey) {
  const seen = new Map();
  const add = (name, kind) => {
    const id = `${normalizeText(name)}|${kind.key}`;
    if (!seen.has(id)) seen.set(id, { name, kind });
  };
  bottles.forEach((bottle) => {
    const kind = kindByKey.get(bottle.key);
    if (kind) add(bottle.name, kind);
  });
  kinds.forEach((kind) => kind.brands.forEach((brand) => add(brand, kind)));
  return [...seen.values()];
}

function guessKind(name, kinds) {
  const text = normalizeText(name);
  const typed = new Set(text.split(/[^a-z0-9]+/).filter(Boolean));
  const hasWords = (words) => {
    const wanted = words.split(/[^a-z0-9]+/).filter(Boolean);
    return wanted.length > 0 && wanted.every((word) => typed.has(word));
  };
  const named = kinds
    .filter((kind) => kind.key !== 'other' && hasWords(normalizeText(kind.name)))
    .sort((a, b) => b.name.length - a.name.length)[0];
  if (named) return named;
  return /liqueur/.test(text) ? kinds.find((kind) => kind.key === OTHER_LIQUEUR_KEY) || null : null;
}

function Stepper({ label, value, onChange }) {
  return (
    <div>
      <span className={styles['field-label']}>{label}</span>
      <span className={styles.stepper}>
        <button type="button" aria-label={`One fewer ${label.toLowerCase()}`} onClick={() => onChange(value - 1)}>
          −
        </button>
        <output>{value}</output>
        <button type="button" aria-label={`One more ${label.toLowerCase()}`} onClick={() => onChange(value + 1)}>
          +
        </button>
      </span>
    </div>
  );
}

export default function AddBottleForm({
  kinds,
  kindByKey,
  bottles,
  locations,
  location,
  onLocation,
  onManageLocations,
  preset,
  matchCount,
  recipeKeys,
  tickItems = [],
  bar = {},
  onTick,
  onAdd,
  onNotice,
  onClose,
}) {
  const [modeKind, setModeKind] = useState(() => (preset?.kindKey ? kindByKey.get(preset.kindKey) || null : null));
  const [pick, setPick] = useState(() => (preset?.name && modeKind ? { name: preset.name, kind: modeKind } : null));
  const [query, setQuery] = useState('');
  const [sealed, setSealed] = useState(0);
  const [open, setOpen] = useState(1);
  const [level, setLevel] = useState(100);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [active, setActive] = useState(0);
  const listId = useId();
  const searchRef = useRef(null);
  const submitRef = useRef(null);
  const kindRef = useRef(null);
  const pickedName = pick?.name;
  const needsKind = Boolean(pick) && !pick.kind;

  useEffect(() => {
    if (!pickedName) return;
    if (!needsKind) submitRef.current?.focus({ preventScroll: true });
    else if (window.matchMedia('(pointer: fine)').matches) kindRef.current?.focus();
  }, [pickedName, needsKind]);

  const typed = query.trim();
  const wanted = looseText(typed);
  const known = vocabulary(kinds, bottles, kindByKey);
  const customPick = (text) => {
    const name = tidyName(text);
    const match = matchKnownName(name, known);
    if (match?.exact) return { name: match.name, kind: match.kind };
    return { name, kind: guessKind(name, kinds) || modeKind, custom: true, suggestion: match };
  };
  const typedPlain = normalizeText(typed);
  const tickResults =
    wanted && !modeKind && onTick
      ? tickItems
          .filter(
            (item) =>
              EXTRA_WORDS[item.key]?.test(typedPlain) ||
              (wanted.length >= 4 && looseText(item.name).startsWith(wanted)),
          )
          .slice(0, 2)
          .map((item) => ({ tick: item, have: bar[item.key] !== undefined }))
      : [];
  const tickOff = ({ tick, have }) => {
    if (!have) {
      onTick(tick.key);
      onNotice({ text: `Checked off ${shortName(tick.name)} under Also on hand.`, before: matchCount });
    }
    setQuery('');
    window.setTimeout(() => searchRef.current?.focus(), 0);
  };
  const wordStart = (name) => {
    const text = looseText(name);
    if (text.startsWith(wanted)) return 0;
    return ` ${text}`.includes(` ${wanted}`) ? 1 : 2;
  };
  let results = [];
  let kindResults = [];
  if (wanted && !modeKind) {
    kindResults = kinds
      .filter(
        (kind) =>
          kind.key !== 'other' &&
          kind.brands.length > 0 &&
          looseText(kind.name).includes(wanted) &&
          !(kind.brands.length === 1 && looseText(kind.brands[0]).includes(wanted)),
      )
      .sort((a, b) => looseText(b.name).startsWith(wanted) - looseText(a.name).startsWith(wanted))
      .slice(0, 4);
  }
  const topKinds = kindResults.filter((kind) => looseText(kind.name).startsWith(wanted));
  const otherKinds = kindResults.filter((kind) => !topKinds.includes(kind));
  const kindRow = (kind) => (
    <li key={`kind|${kind.key}`} role="presentation">
      <button type="button" {...optionProps(kind)} onClick={() => browseKind(kind)}>
        <span>{kind.name}</span>
        <span className={`${styles.tag} ${styles.plain}`}>See brands</span>
      </button>
    </li>
  );
  const browseKind = (kind) => {
    if (kind.brands.length === 1) {
      setPick({ name: kind.brands[0], kind });
      return;
    }
    setModeKind(kind);
    setQuery('');
    window.setTimeout(() => searchRef.current?.focus(), 0);
  };
  if (wanted) {
    results = known
      .filter((entry) => looseText(entry.name).includes(wanted))
      .sort((a, b) => wordStart(a.name) - wordStart(b.name) || a.name.localeCompare(b.name))
      .slice(0, MAX_RESULTS);
  } else if (modeKind) {
    results = [...new Set(modeKind.brands)].map((name) => ({ name, kind: modeKind }));
  }
  const custom = wanted ? { custom: true } : null;
  const options = [...tickResults, ...topKinds, ...results, ...otherKinds, ...(custom ? [custom] : [])];
  const activeOption = options[Math.min(active, options.length - 1)];
  const optionId = (option) => `${listId}-${options.indexOf(option)}`;
  const optionProps = (option, className = '') => ({
    id: optionId(option),
    role: 'option',
    'aria-selected': option === activeOption,
    className: `${className} ${option === activeOption ? styles['active-result'] : ''}`.trim() || undefined,
  });
  const choose = (option) => {
    if (!option) return;
    if (option.tick) tickOff(option);
    else if (option.custom) setPick(customPick(typed));
    else if (option.kind) setPick({ name: option.name, kind: option.kind });
    else browseKind(option);
  };
  const clamp = (value) => Math.max(0, Math.min(MAX_EACH, value));
  const ready = Boolean(pick?.kind) && sealed + open > 0;
  const sized = hasSizes(pick?.kind || modeKind);

  function submit(event) {
    event.preventDefault();
    if (!ready) return;
    const entry = { key: pick.kind.key, name: pick.name, size: sized ? size : DEFAULT_SIZE, location };
    const total = sealed + open;
    const accepted = onAdd([
      ...Array.from({ length: open }, () => ({ ...entry, sealed: false, fill: level })),
      ...Array.from({ length: sealed }, () => ({ ...entry, sealed: true, fill: 100 })),
    ]);
    if (accepted === false) return;
    onNotice({ text: `Added ${total} ${total === 1 ? 'bottle' : 'bottles'} of ${pick.name}.`, before: matchCount });
    setPick(null);
    setModeKind(null);
    setQuery('');
    setSealed(0);
    setOpen(1);
    setLevel(100);
    setSize(DEFAULT_SIZE);
    window.setTimeout(() => searchRef.current?.focus(), 0);
  }

  return (
    <form className={styles.form} autoComplete="off" onSubmit={submit}>
      {pick ? (
        <div>
          <span className={styles['field-label']}>Adding</span>
          <div className={styles.chosen}>
            <strong>{pick.name}</strong>
            {pick.kind && !pick.custom && <span className={styles.tag}>{kindTag(pick.kind, pick.name)}</span>}
            <button type="button" className={styles.link} onClick={() => setPick(null)}>
              Change
            </button>
          </div>
          {pick.suggestion && (
            <p className={styles.nudge} role="status">
              <span>
                Did you mean <strong>{pick.suggestion.name}</strong>?
              </span>
              <button
                type="button"
                className={styles.link}
                onClick={() => setPick({ name: pick.suggestion.name, kind: pick.suggestion.kind })}
              >
                Use that
              </button>
              <button type="button" className={styles.link} onClick={() => setPick({ ...pick, suggestion: null })}>
                Keep mine
              </button>
            </p>
          )}
          {pick.custom && (
            <label className={styles['field-label']}>
              What kind is it?
              <select
                ref={kindRef}
                value={pick.kind?.key || ''}
                onChange={(event) => setPick({ ...pick, kind: kindByKey.get(event.target.value) || null })}
              >
                <option value="">Choose one</option>
                {kindGroups(kinds).map((group) => (
                  <optgroup key={group.title} label={group.title}>
                    {group.kinds.map((kind) => (
                      <option key={kind.key} value={kind.key}>
                        {kindLabel(kind)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
          {needsKind && <p className={styles['no-match']}>Choose a kind, then tap Add to my bar.</p>}
          {pick.kind && recipeKeys && !recipeKeys.has(pick.kind.key) && (
            <p className={styles['no-match']}>
              No recipes here call for this kind of bottle yet, so it won&apos;t add to your recipe list. It still goes
              on your shelf.
            </p>
          )}
        </div>
      ) : (
        <div>
          <label className={styles['field-label']}>
            {modeKind ? `Which ${modeKind.name.toLowerCase()}?` : 'Find your bottle'}
            <input
              ref={searchRef}
              type="text"
              data-autofocus
              value={query}
              maxLength={120}
              placeholder="Start typing a brand or a kind"
              autoFocus
              enterKeyHint="done"
              autoCapitalize="words"
              autoCorrect="off"
              spellCheck={false}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={options.length > 0}
              aria-controls={options.length > 0 ? listId : undefined}
              aria-activedescendant={activeOption ? optionId(activeOption) : undefined}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  const step = event.key === 'ArrowDown' ? 1 : -1;
                  setActive(Math.max(0, Math.min(options.length - 1, Math.min(active, options.length - 1) + step)));
                  return;
                }
                if (event.key !== 'Enter') return;
                event.preventDefault();
                choose(activeOption);
              }}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
            />
          </label>
          {modeKind && !preset?.name && (
            <button type="button" className={styles.link} onClick={() => setModeKind(null)}>
              Search all bottles
            </button>
          )}
          {(results.length > 0 || kindResults.length > 0 || wanted) && (
            <ul id={listId} className={styles.results} role="listbox" aria-label="Matching bottles">
              {tickResults.map((option) => (
                <li key={`tick|${option.tick.key}`} role="presentation">
                  <button type="button" {...optionProps(option)} onClick={() => tickOff(option)}>
                    <span>{shortName(option.tick.name)}</span>
                    <span className={`${styles.tag} ${styles.plain}`}>
                      {option.have ? 'Already checked off' : 'Also on hand. Check it off'}
                    </span>
                  </button>
                </li>
              ))}
              {topKinds.map(kindRow)}
              {results.map((entry) => (
                <li key={`${entry.kind.key}|${entry.name}`} role="presentation">
                  <button
                    type="button"
                    {...optionProps(entry)}
                    onClick={() => setPick({ name: entry.name, kind: entry.kind })}
                  >
                    <span>{entry.name}</span>
                    <span className={styles.tag}>{kindTag(entry.kind, entry.name)}</span>
                  </button>
                </li>
              ))}
              {otherKinds.map(kindRow)}
              {wanted && (
                <li role="presentation">
                  <button
                    type="button"
                    {...optionProps(custom, styles['new-result'])}
                    onClick={() => setPick(customPick(typed))}
                  >
                    <span>Use “{typed}”</span>
                    <span className={`${styles.tag} ${styles.plain}`}>New bottle</span>
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      )}

      <div className={styles.quantities}>
        <Stepper label="Open" value={open} onChange={(value) => setOpen(clamp(value))} />
        <Stepper label="Sealed" value={sealed} onChange={(value) => setSealed(clamp(value))} />
      </div>

      {open > 0 && (
        <label className={styles['field-label']}>
          {open > 1 ? 'About how full are the open ones?' : 'About how full is the open one?'}
          <span className={styles['level-line']}>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={level}
              onChange={(event) => setLevel(Number(event.target.value))}
            />
            <span className={styles.percent}>{level}%</span>
          </span>
        </label>
      )}

      <div className={sized ? styles.extras : undefined}>
        {sized && (
          <label className={styles['field-label']}>
            Size
            <select value={size} onChange={(event) => setSize(Number(event.target.value))}>
              {BOTTLE_SIZES.map((ml) => (
                <option key={ml} value={ml}>
                  {sizeLabel(ml)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={styles['field-label']}>
          Where is it?
          <LocationPicker
            live
            value={location}
            locations={locations}
            onChange={onLocation}
            onManage={onManageLocations}
          />
        </label>
      </div>

      <div className={styles['form-actions']}>
        <button ref={submitRef} type="submit" disabled={!ready}>
          Add to my bar
        </button>
        <button type="button" className={styles.link} onClick={onClose}>
          Done adding
        </button>
      </div>
    </form>
  );
}
