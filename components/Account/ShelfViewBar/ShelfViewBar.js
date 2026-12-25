import { useEffect, useRef } from 'react';
import styles from './ShelfViewBar.module.scss';

export default function ShelfViewBar({ view, onView, joined, showHelp, onHelp }) {
  const helpRef = useRef(null);

  useEffect(() => {
    if (!showHelp) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onHelp(false);
    };
    const onPointer = (event) => {
      if (!helpRef.current?.contains(event.target)) onHelp(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [showHelp, onHelp]);

  return (
    <div className={`${styles['stage-bar']} ${joined ? styles.joined : ''}`}>
      <span ref={helpRef} className={`${styles.help} ${view === 'list' ? styles['help-off'] : ''}`}>
        <button
          type="button"
          aria-label="How the shelf works"
          aria-expanded={showHelp}
          onClick={() => onHelp(!showHelp)}
        >
          i
        </button>
        {showHelp && (
          <span className={styles['help-note']} role="note">
            Tap a bottle to update it. A gold cap means it&apos;s still sealed, and a gold tag counts the sealed ones
            behind an open bottle.
          </span>
        )}
      </span>
      <span className={styles.views}>
        <button type="button" aria-pressed={view === 'shelf'} onClick={() => onView('shelf')}>
          Shelf
        </button>
        <button type="button" aria-pressed={view === 'list'} onClick={() => onView('list')}>
          List
        </button>
      </span>
    </div>
  );
}
