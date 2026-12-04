import styles from './BarPills.module.scss';

// What's in someone's bar at a glance, in checklist order. `items` is every
// checklist item ({ key, name }); only the ones in `bar` are shown. Names lose
// their bracketed examples ("Orange liqueur (Cointreau, triple sec)") to stay short.
// With `onRemove`, each pill gets an x that takes the bottle out of the bar.
export default function BarPills({ items, bar, onRemove }) {
  const owned = items.filter((item) => bar[item.key] !== undefined);
  if (owned.length === 0) return null;

  return (
    <ul className={`${styles.pills} ${onRemove ? styles.removable : ''}`}>
      {owned.map((item) => {
        const name = item.name.replace(/\s*\(.*\)$/, '');
        return (
          <li key={item.key}>
            {name}
            {onRemove && (
              <button type="button" aria-label={`Remove ${name} from your bar`} onClick={() => onRemove(item.key)}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                  <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
