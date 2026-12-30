import { useState } from 'react';
import { openSignIn } from '../../../utils/accountStore';
import styles from './SavePrompt.module.scss';

export const NUDGE_BOTTLES = 5;
const NUDGE_KEY = 'cu-bar-save-nudge';

function nudgeDismissed() {
  try {
    return window.localStorage.getItem(NUDGE_KEY) === 'dismissed';
  } catch {
    return false;
  }
}

function saveNudgeDismissed() {
  try {
    window.localStorage.setItem(NUDGE_KEY, 'dismissed');
  } catch {
    return;
  }
}

export default function SavePrompt({ bottleCount }) {
  const [dismissed, setDismissed] = useState(nudgeDismissed);

  if (bottleCount >= NUDGE_BOTTLES && !dismissed) {
    return (
      <section className={styles.nudge} aria-label="Keep your bar">
        <p>
          <strong>Your {bottleCount} bottles are only saved in this browser.</strong> Create a free account to keep
          them, use your bar on your phone, and share it.
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.create} onClick={() => openSignIn({ trigger: 'my_bar_nudge' })}>
            Create a free account
          </button>
          <button
            type="button"
            className={styles.later}
            onClick={() => {
              saveNudgeDismissed();
              setDismissed(true);
            }}
          >
            Not now
          </button>
        </div>
      </section>
    );
  }

  return (
    <p className={styles.line}>
      Your bar is only saved in this browser.{' '}
      <button type="button" onClick={() => openSignIn({ trigger: 'my_bar_notice' })}>
        Create a free account or sign in
      </button>{' '}
      to keep it, use it on your phone, and share it.
    </p>
  );
}
