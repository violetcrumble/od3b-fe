import { useEffect, useRef, useState } from 'react';
import { LOCATION_MAX } from '../../../data/barShelf';
import styles from './Bottles.module.scss';

const tidy = (text) => text.trim().replace(/\s+/g, ' ');

function LocationRow({ location, count, others, onChange }) {
  const [draft, setDraft] = useState(location);
  const [removing, setRemoving] = useState(false);
  const typed = tidy(draft);
  const match = others.find((other) => other.toLowerCase() === typed.toLowerCase());
  const next = match || typed;
  const bottles = `${count} ${count === 1 ? 'bottle' : 'bottles'}`;

  if (removing) {
    return (
      <li className={styles['place-row']}>
        <span className={styles['place-ask']}>
          Take “{location}” off {bottles}? They stay on your shelf.
        </span>
        <button type="button" className={styles['place-remove']} onClick={() => onChange(location, '')}>
          Yes, remove
        </button>
        <button type="button" className={styles.ghost} onClick={() => setRemoving(false)}>
          Cancel
        </button>
      </li>
    );
  }

  return (
    <li className={styles['place-row']}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (next && next !== location) onChange(location, next);
        }}
      >
        <input
          type="text"
          value={draft}
          maxLength={LOCATION_MAX}
          aria-label={`Name of ${location}`}
          autoCapitalize="words"
          enterKeyHint="done"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" disabled={!next || next === location}>
          {match ? 'Merge' : 'Rename'}
        </button>
      </form>
      <span className={styles['place-count']}>{match ? `Joins “${match}”` : bottles}</span>
      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove the location ${location}`}
        onClick={() => setRemoving(true)}
      >
        Remove
      </button>
    </li>
  );
}

export default function LocationManager({ locations, bottles, onChange, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.places}
      aria-label="Edit locations"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== dialogRef.current) return;
        const box = dialogRef.current.getBoundingClientRect();
        const inside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom;
        if (!inside) onClose();
      }}
    >
      <div className={styles['places-head']}>
        <h3>Edit locations</h3>
        <button type="button" className={styles.ghost} onClick={onClose}>
          Done
        </button>
      </div>
      {locations.length === 0 ? (
        <p>No locations yet. Add one from any bottle.</p>
      ) : (
        <>
          <p>A change here applies to every bottle in that location.</p>
          <ul>
            {locations.map((location) => (
              <LocationRow
                key={location}
                location={location}
                count={bottles.filter((bottle) => bottle.location === location).length}
                others={locations.filter((other) => other !== location)}
                onChange={onChange}
              />
            ))}
          </ul>
        </>
      )}
    </dialog>
  );
}
