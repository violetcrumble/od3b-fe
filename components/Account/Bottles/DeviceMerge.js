import { useState } from 'react';
import { resolveDeviceMerge } from '../../../utils/accountStore';
import Modal from '../../Modal/Modal';
import styles from './Bottles.module.scss';

const bottlesWord = (count) => (count === 1 ? 'bottle' : 'bottles');

export default function DeviceMerge({ merge, accountCount, onLater }) {
  const [busy, setBusy] = useState(false);
  const { count, same } = merge;
  const fresh = count - same;

  const choose = async (choice) => {
    setBusy(true);
    await resolveDeviceMerge(choice);
    setBusy(false);
  };

  return (
    <Modal title="Bottles on this device" onClose={onLater}>
      <div className={styles.merge}>
        <p>
          This device has {count} {bottlesWord(count)} you added before signing in. Your account already has{' '}
          {accountCount}.
        </p>
        {same > 0 && (
          <p>
            {same === count
              ? count === 1
                ? 'It has the same name as a bottle already in your account, so adding it would give you a double.'
                : 'They all have the same names as bottles already in your account, so adding them would give you doubles.'
              : `${same} of them ${same === 1 ? 'has the same name as a bottle' : 'have the same names as bottles'} already in your account.`}
          </p>
        )}
        <div className={styles['merge-actions']}>
          {fresh > 0 && same > 0 && (
            <button type="button" className="button-primary" disabled={busy} onClick={() => choose('new')}>
              Add only the {fresh} new {fresh === 1 ? 'one' : 'ones'}
            </button>
          )}
          <button
            type="button"
            className={same === 0 ? 'button-primary' : 'button-secondary'}
            disabled={busy}
            onClick={() => choose('all')}
          >
            {count === 1 ? 'Add it' : `Add all ${count}`}
          </button>
          <button
            type="button"
            className={same === count ? 'button-primary' : 'button-secondary'}
            disabled={busy}
            onClick={() => choose('none')}
          >
            {count === 1 ? "Don't add it" : "Don't add any"}
          </button>
        </div>
        <p className={styles['merge-note']}>
          Whatever you don&apos;t add is cleared from this device. Close this to decide later.
        </p>
      </div>
    </Modal>
  );
}
