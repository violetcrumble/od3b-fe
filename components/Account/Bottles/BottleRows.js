import { isLow } from '../../../utils/barShelf';
import styles from './Bottles.module.scss';

function BottleRow({ bottle, onUpdate, onRemove }) {
  const remove = (
    <button
      type="button"
      className={styles.remove}
      aria-label={bottle.sealed ? 'Remove this bottle' : 'Finished, remove this bottle'}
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
          aria-label="How full"
          onChange={(event) => onUpdate(bottle.id, { fill: Number(event.target.value) })}
        />
        <span className={styles.percent}>{bottle.fill}%</span>
      </span>
      {remove}
    </div>
  );
}

export default function ProductCard({ product, panel, onUpdate, onRemove, onAddAnother, onClose }) {
  const count = product.bottles.length;
  const sealed = product.bottles.filter((bottle) => bottle.sealed).length;
  const open = product.bottles.filter((bottle) => !bottle.sealed);
  const low = open.length > 0 && open.every(isLow);

  return (
    <div className={panel ? styles.panel : styles.card}>
      <div className={styles['card-head']}>
        <h3>{product.name}</h3>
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
