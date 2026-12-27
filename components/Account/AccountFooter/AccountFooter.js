import { useState } from 'react';
import Link from 'next/link';
import { deleteAccount, useAccount } from '../../../utils/accountStore';
import styles from './AccountFooter.module.scss';

// Sits at the bottom of the account home, My Favorites and My Bar: who's signed in, the privacy
// link, and delete my account (asked twice, since it can't be undone).
export default function AccountFooter() {
  const { status, user } = useAccount();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (status !== 'signedIn' || !user) return null;

  async function handleDelete() {
    setDeleting(true);
    setErrorMessage('');
    const error = await deleteAccount();
    // On success the store signs out and this component goes away with it.
    if (error) {
      setDeleting(false);
      setErrorMessage(error);
    }
  }

  return (
    <div className={styles['account-footer']}>
      <p>
        Signed in as <strong>{user.email}</strong>. <Link href="/privacy">How we handle your data</Link>
      </p>

      {confirming ? (
        <div className={styles.confirm} role="group" aria-label="Confirm deleting your account">
          <p>
            This permanently deletes your login, your favorites and your bar. It can&apos;t be undone. If you get the
            newsletter, that&apos;s separate: use the unsubscribe link in any issue.
          </p>
          <button type="button" className={styles.danger} onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Yes, delete my account'}
          </button>
          <button type="button" className="button-secondary" onClick={() => setConfirming(false)} disabled={deleting}>
            Cancel
          </button>
          {errorMessage && (
            <p className={styles.error} role="alert">
              {errorMessage}
            </p>
          )}
        </div>
      ) : (
        <button type="button" className={styles.link} onClick={() => setConfirming(true)}>
          Delete my account
        </button>
      )}
    </div>
  );
}
