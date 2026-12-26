import { useId, useRef, useState } from 'react';
import { LOCATION_MAX } from '../../../data/barShelf';
import styles from './Bottles.module.scss';

const NEW = '__new';
const MANAGE = '__manage';

export default function LocationPicker({ label, value, locations, live, onChange, onManage }) {
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const listId = useId();
  const backToPicker = useRef(false);
  const tidy = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase();
  const options = value && !locations.includes(value) ? [...locations, value] : locations;

  if (typing) {
    const commit = () => {
      const typed = draft.trim().replace(/\s+/g, ' ');
      const next = locations.find((location) => tidy(location) === tidy(typed)) || typed;
      if (next && (!live || next !== typed)) onChange(next);
      setTyping(false);
    };
    const field = (
      <>
        <input
          list={listId}
          type="text"
          value={draft}
          maxLength={LOCATION_MAX}
          placeholder="Like Shelf 1 or Bar cart"
          aria-label={`New location${label ? ` for ${label}` : ''}`}
          autoFocus
          autoCapitalize="words"
          enterKeyHint="done"
          onChange={(event) => {
            setDraft(event.target.value);
            if (live) onChange(event.target.value.trim());
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            backToPicker.current = !live;
            event.currentTarget.blur();
          }}
        />
        <datalist id={listId}>
          {locations.map((location) => (
            <option key={location} value={location} />
          ))}
        </datalist>
      </>
    );
    if (live) return field;
    return (
      <span className={styles['location-new']}>
        {field}
        <button type="button" onClick={commit}>
          Save
        </button>
      </span>
    );
  }

  return (
    <select
      ref={(element) => {
        if (!element || !backToPicker.current) return;
        backToPicker.current = false;
        element.focus();
      }}
      value={value}
      aria-label={label ? `Where this ${label} is` : undefined}
      onChange={(event) => {
        if (event.target.value === MANAGE) return onManage();
        if (event.target.value !== NEW) return onChange(event.target.value);
        setDraft('');
        setTyping(true);
        return undefined;
      }}
    >
      <option value="">No location</option>
      {options.map((location) => (
        <option key={location} value={location}>
          {location}
        </option>
      ))}
      <option value={NEW}>New location…</option>
      {onManage && locations.length > 0 && <option value={MANAGE}>Edit locations…</option>}
    </select>
  );
}
