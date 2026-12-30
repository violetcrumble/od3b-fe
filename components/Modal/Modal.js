import { useEffect, useId, useRef } from 'react';
import useScrollLock from '../../utils/useScrollLock';
import styles from './Modal.module.scss';

export default function Modal({ title, onClose, doneLabel, wide, toast, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  useScrollLock(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    if (!dialog.open) dialog.showModal();
    const roomy = window.matchMedia('(min-width: 600px)').matches;
    const first = roomy && dialog.querySelector('[data-autofocus]');
    (first || dialog.querySelector('h2')).focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.modal} ${wide ? styles.wide : ''}`}
      aria-labelledby={titleId}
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
      {toast && (
        <div key={toast.id} className={styles.toast} role="status">
          <div className={styles['toast-text']}>{toast.content}</div>
          {toast.onDismiss && (
            <button type="button" className={styles['toast-close']} aria-label="Dismiss" onClick={toast.onDismiss}>
              <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                <path
                  d="M3 3l12 12M15 3L3 15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      )}
      <div className={styles.head}>
        <h2 id={titleId} tabIndex={-1}>
          {title}
        </h2>
        <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M3 3l12 12M15 3L3 15" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className={styles.body}>{children}</div>
      {doneLabel && (
        <div className={styles.foot}>
          <button type="button" className="button-primary" onClick={onClose}>
            {doneLabel}
          </button>
        </div>
      )}
    </dialog>
  );
}
