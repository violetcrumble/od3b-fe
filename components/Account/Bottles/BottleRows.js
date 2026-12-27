import { useEffect, useRef, useState } from 'react';
import { BOTTLE_SIZES, DEFAULT_SIZE, hasSizes, kindLabel, sizeLabel } from '../../../data/barShelf';
import { isLow, kindGroups, kindTag } from '../../../utils/barShelf';
import { knownBrands, matchKnownName, tidyName } from '../../../utils/bottleNames';
import Modal from '../../Modal/Modal';
import LocationPicker from './LocationPicker';
import styles from './Bottles.module.scss';

const CONFETTI = [
  [26, -44, 160],
  [52, -36, -220],
  [78, -46, 300],
  [104, -30, -140],
  [126, -40, 240],
  [40, -14, -300],
  [70, -20, 200],
  [98, -8, -180],
  [132, -16, 320],
  [20, -26, -260],
  [60, 6, 180],
  [112, 4, -240],
  [-14, -34, 220],
  [-22, -10, -200],
];

function BottleRow({ bottle, sized, locations, onUpdate, onRemove, onManageLocations }) {
  const { name } = bottle;
  const [saved, setSaved] = useState(false);
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    if (!popped) return undefined;
    const timer = window.setTimeout(() => setPopped(false), 1400);
    return () => window.clearTimeout(timer);
  }, [popped]);

  useEffect(() => {
    if (!saved) return undefined;
    const timer = window.setTimeout(() => setSaved(false), 2500);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const change = (patch) => {
    Promise.resolve(onUpdate(bottle.id, patch)).then((kept) => setSaved(kept === false ? 'failed' : true));
  };
  const details = (
    <span className={styles.details}>
      {sized && (
        <select
          value={bottle.size}
          aria-label={`Size of this ${name}`}
          onChange={(event) => change({ size: Number(event.target.value) })}
        >
          {BOTTLE_SIZES.map((ml) => (
            <option key={ml} value={ml}>
              {sizeLabel(ml)}
            </option>
          ))}
        </select>
      )}
      <LocationPicker
        label={name}
        value={bottle.location}
        locations={locations}
        onChange={(location) => change({ location })}
        onManage={onManageLocations}
      />
      {saved && (
        <span className={saved === 'failed' ? styles['not-saved'] : styles.saved} role="status">
          {saved === 'failed' ? 'Not saved' : 'Saved'}
        </span>
      )}
    </span>
  );
  const remove = (
    <button
      type="button"
      className={styles.remove}
      aria-label={bottle.sealed ? `Remove this sealed ${name}` : `Finished, remove this ${name}`}
      onClick={() => onRemove(bottle.id)}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path
          d="M2.5 4.5h11M6.5 4.5V3h3v1.5M4 4.5l.7 8.5h6.6l.7-8.5M6.7 7v4M9.3 7v4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Remove
    </button>
  );

  if (bottle.sealed) {
    return (
      <div className={styles.row}>
        <span className={`${styles.state} ${styles.sealed}`}>Sealed</span>
        <button
          type="button"
          className="button-secondary"
          aria-label={`Open this ${name}`}
          onClick={() => {
            setPopped(true);
            onUpdate(bottle.id, { sealed: false, fill: 100 });
          }}
        >
          Open it
        </button>
        {remove}
        {details}
      </div>
    );
  }

  return (
    <div className={styles.row}>
      <span className={`${styles.state} ${popped ? styles['just-opened'] : ''}`}>Open</span>
      {popped && (
        <span className={styles.party} aria-hidden="true">
          {CONFETTI.map(([x, y, turn]) => (
            <i key={`${x},${y}`} style={{ '--x': `${x}px`, '--y': `${y}px`, '--turn': `${turn}deg` }} />
          ))}
        </span>
      )}
      <span className={styles.level}>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={bottle.fill}
          aria-label={`How full is this ${name}`}
          onChange={(event) => onUpdate(bottle.id, { fill: Number(event.target.value) })}
        />
        <span className={styles.percent}>{bottle.fill}%</span>
      </span>
      {bottle.fill === 100 && (
        <button
          type="button"
          className="button-secondary"
          aria-label={`Mark this ${name} as sealed`}
          onClick={() => onUpdate(bottle.id, { sealed: true, fill: 100 })}
        >
          Seal it
        </button>
      )}
      {remove}
      {details}
    </div>
  );
}

function EditProduct({ product, kinds, onSave, onCancel }) {
  const [name, setName] = useState(product.name);
  const [kindKey, setKindKey] = useState(product.kind.key);
  const [kept, setKept] = useState(null);
  const typed = tidyName(name);
  const changed = typed !== product.name || kindKey !== product.kind.key;
  const match = typed ? matchKnownName(typed, knownBrands(kinds)) : null;
  const suggestion = match && match.name !== typed && kept !== typed ? match : null;

  return (
    <form
      className={styles.edit}
      onSubmit={(event) => {
        event.preventDefault();
        if (changed && typed) onSave(match?.exact ? match.name : typed, kindKey);
      }}
    >
      <label>
        Name
        <input
          type="text"
          data-autofocus
          value={name}
          maxLength={120}
          autoCapitalize="words"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      {suggestion && (
        <p className={styles.nudge} role="status">
          <span>
            Did you mean <strong>{suggestion.name}</strong>?
          </span>
          <button
            type="button"
            className={styles.link}
            onClick={() => {
              setName(suggestion.name);
              setKindKey(suggestion.kind.key);
            }}
          >
            Use that
          </button>
          <button type="button" className={styles.link} onClick={() => setKept(typed)}>
            Keep mine
          </button>
        </p>
      )}
      <label>
        Kind
        <select value={kindKey} onChange={(event) => setKindKey(event.target.value)}>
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
      <div className={styles['edit-actions']}>
        <button type="submit" className={styles.save} disabled={!changed || !typed}>
          Save
        </button>
        <button type="button" className="button-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function UndoButton({ onUndo }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <button ref={ref} type="button" onClick={onUndo}>
      Undo
    </button>
  );
}

export function ProductRow({ product, expanded, onToggle, hideKind, ...actions }) {
  const every = product.bottles;
  const open = every.filter((bottle) => !bottle.sealed);
  const sealed = every.length - open.length;
  const low = sealed === 0 && open.length > 0 && open.every(isLow);
  const single = every.length === 1 ? every[0] : null;
  const sized = hasSizes(product.kind);
  const sizes = [...new Set(sized ? every.map((bottle) => bottle.size) : [])]
    .filter((size) => size !== DEFAULT_SIZE)
    .sort((a, b) => a - b)
    .map(sizeLabel);
  const places = [...new Set(every.map((bottle) => bottle.location).filter(Boolean))];
  const facts = [...sizes, ...places].join(', ');
  const panelId = `bottle-row-${product.id.replace(/[^a-z0-9]+/gi, '-')}`;

  let status;
  if (single && single.sealed) status = 'Sealed';
  else if (single) status = `${single.fill}%`;
  else status = [open.length > 0 && `${open.length} open`, sealed > 0 && `${sealed} sealed`].filter(Boolean).join(', ');

  return (
    <div className={`${styles.item} ${expanded ? styles['item-open'] : ''}`}>
      <button
        type="button"
        className={styles.summary}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => onToggle(product.id)}
      >
        <span className={styles['summary-name']}>
          <strong>{product.name}</strong>
          {!hideKind && <span className={styles.tag}>{kindTag(product.kind, product.name)}</span>}
          {facts && <span className={styles['summary-facts']}>{facts}</span>}
        </span>
        <span className={`${styles['summary-status']} ${low ? styles['summary-low'] : ''}`}>
          {single && !single.sealed && (
            <span className={styles.meter} aria-hidden="true">
              <span style={{ width: `${single.fill}%` }} />
            </span>
          )}
          {status}
        </span>
        <svg className={styles.chevron} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {expanded && (
        <div id={panelId}>
          <ProductCard embedded product={product} {...actions} />
        </div>
      )}
    </div>
  );
}

export default function ProductCard({
  product,
  panel,
  embedded,
  locations,
  onUpdate,
  onRemove,
  onAddAnother,
  onManageLocations,
  onEdit,
  kinds,
  onClose,
  undo,
}) {
  const [editing, setEditing] = useState(false);
  const every = product.allBottles || product.bottles;
  const count = every.length;
  const sealed = every.filter((bottle) => bottle.sealed).length;
  const open = every.filter((bottle) => !bottle.sealed);
  const low = open.length > 0 && open.every(isLow);
  const sized = hasSizes(product.kind);
  const sizes = [...new Set(sized ? every.map((bottle) => bottle.size) : [])]
    .filter((size) => size !== DEFAULT_SIZE)
    .sort((a, b) => a - b);
  const headingRef = useRef(null);

  useEffect(() => {
    if (panel) headingRef.current?.focus({ preventScroll: true });
  }, [panel, product.id]);

  let cardClass = styles.card;
  if (panel) cardClass = styles.panel;
  if (embedded) cardClass = styles.embedded;

  return (
    <div
      className={cardClass}
      role={panel ? 'region' : undefined}
      aria-label={panel ? `${product.name}, ${kindTag(product.kind, product.name)}` : undefined}
    >
      <div className={styles['card-head']} hidden={embedded}>
        <h3 ref={headingRef} tabIndex={panel ? -1 : undefined}>
          {product.name}
        </h3>
        <span className={styles.tag}>{kindTag(product.kind, product.name)}</span>
        {sizes.map((size) => (
          <span key={size} className={`${styles.tag} ${styles.plain}`}>
            {sizeLabel(size)}
          </span>
        ))}
        {count > 1 && <span className={`${styles.tag} ${styles.plain}`}>{count} bottles</span>}
        {low && sealed === 0 && <span className={`${styles.tag} ${styles.low}`}>Running low</span>}
        {low && sealed > 0 && <span className={`${styles.tag} ${styles.plain}`}>Low, {sealed} sealed behind it</span>}
        {panel && (
          <button type="button" className={`button-secondary ${styles.done}`} onClick={onClose}>
            Done
          </button>
        )}
      </div>
      {undo && (
        <p className={styles['undo-line']} role="status">
          Removed {undo.name}.
          <UndoButton key={undo.id} onUndo={undo.onUndo} />
        </p>
      )}
      {product.bottles.map((bottle) => (
        <BottleRow
          key={bottle.id}
          bottle={bottle}
          sized={sized}
          locations={locations}
          onUpdate={onUpdate}
          onRemove={onRemove}
          onManageLocations={onManageLocations}
        />
      ))}
      {onEdit && editing && (
        <Modal title="Edit name or kind" onClose={() => setEditing(false)}>
          <p className={styles['edit-note']}>
            {every.length > 1 ? `This changes all ${every.length} bottles of ${product.name}.` : product.name}
          </p>
          <EditProduct
            product={product}
            kinds={kinds}
            onCancel={() => setEditing(false)}
            onSave={(name, kindKey) => {
              setEditing(false);
              onEdit(product, { name, key: kindKey });
            }}
          />
        </Modal>
      )}
      <div className={styles['card-foot']}>
        <button type="button" className={styles.link} onClick={() => onAddAnother(product)}>
          + Add another bottle of {product.name}
        </button>
        {onEdit && (
          <button type="button" className={styles.link} aria-haspopup="dialog" onClick={() => setEditing(true)}>
            Edit name or kind
          </button>
        )}
      </div>
    </div>
  );
}
