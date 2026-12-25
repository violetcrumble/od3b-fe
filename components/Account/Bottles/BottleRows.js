import { useEffect, useRef } from 'react';
import { isLow } from '../../../utils/barShelf';
import styles from './Bottles.module.scss';

function BottleRow({ bottle, onUpdate, onRemove }) {
  const { name } = bottle;
  const remove = (
    <button
      type="button"
      className={styles.remove}
      aria-label={bottle.sealed ? `Remove this sealed ${name}` : `Finished, remove this ${name}`}
      onClick={() => onRemove(bottle.id)}
    >
      <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );

  if (bottle.sealed) {
    return (
      <div className={styles.row}>
        <span className={`${styles.state} ${styles.sealed}`}>Sealed</span>
        <button
          type="button"
          className={styles.ghost}
          aria-label={`Open this ${name}`}
          onClick={() => onUpdate(bottle.id, { sealed: false, fill: 100 })}
        >
          Open it
        </button>
        {remove}
      </div>
    );
  }

  return (
    <div className={styles.row}>
      <span className={styles.state}>Open</span>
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
      {remove}
    </div>
  );
}

export default function ProductCard({ product, panel, onUpdate, onRemove, onAddAnother, onClose }) {
  const every = product.allBottles || product.bottles;
  const count = every.length;
  const sealed = every.filter((bottle) => bottle.sealed).length;
  const open = every.filter((bottle) => !bottle.sealed);
  const low = open.length > 0 && open.every(isLow);
  const headingRef = useRef(null);

  useEffect(() => {
    if (panel) headingRef.current?.focus({ preventScroll: true });
  }, [panel, product.id]);

  return (
    <div
      className={panel ? styles.panel : styles.card}
      role={panel ? 'region' : undefined}
      aria-label={panel ? `${product.name}, ${product.kind.name}` : undefined}
    >
      <div className={styles['card-head']}>
        <h3 ref={headingRef} tabIndex={panel ? -1 : undefined}>
          {product.name}
        </h3>
        <span className={styles.tag}>{product.kind.name}</span>
        {count > 1 && <span className={`${styles.tag} ${styles.plain}`}>{count} bottles</span>}
        {low && sealed === 0 && <span className={`${styles.tag} ${styles.low}`}>Running low</span>}
        {low && sealed > 0 && <span className={`${styles.tag} ${styles.plain}`}>Low, {sealed} sealed behind it</span>}
        {panel && (
          <button type="button" className={`${styles.ghost} ${styles.done}`} onClick={onClose}>
            Done
          </button>
        )}
      </div>
      {product.bottles.map((bottle) => (
        <BottleRow key={bottle.id} bottle={bottle} onUpdate={onUpdate} onRemove={onRemove} />
      ))}
      <div className={styles['card-foot']}>
        <button type="button" className={styles.link} onClick={() => onAddAnother(product)}>
          + Add another
        </button>
      </div>
    </div>
  );
}
