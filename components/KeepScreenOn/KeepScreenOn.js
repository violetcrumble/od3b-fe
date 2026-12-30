import { useEffect, useState, useSyncExternalStore } from 'react';
import styles from './KeepScreenOn.module.scss';

const subscribeToNothing = () => () => {};
const canKeepAwake = () => 'wakeLock' in navigator;

export default function KeepScreenOn() {
  const supported = useSyncExternalStore(subscribeToNothing, canKeepAwake, () => false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!on) return undefined;
    let lock = null;
    let stopped = false;

    const hold = async () => {
      try {
        const next = await navigator.wakeLock.request('screen');
        if (stopped) next.release();
        else lock = next;
      } catch {
        setOn(false);
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') hold();
    };

    hold();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release();
    };
  }, [on]);

  if (!supported) return null;

  return (
    <label className={styles.switch}>
      <input type="checkbox" role="switch" checked={on} onChange={(event) => setOn(event.target.checked)} />
      <span>Keep my screen on while I make this</span>
    </label>
  );
}
