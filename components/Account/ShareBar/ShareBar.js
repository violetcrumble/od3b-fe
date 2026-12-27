import { useEffect, useState } from 'react';
import { loadShare, openSignIn, saveShare, stopShare } from '../../../utils/accountStore';
import trackEvent from '../../../utils/analytics';
import { SHARE_HANDLE_MAX, SHARE_NAME_MAX, cleanHandle, handleProblem, sharePath } from '../../../utils/sharedBar';
import Modal from '../../Modal/Modal';
import styles from './ShareBar.module.scss';

export default function ShareBar({ suggestedHandle, signedOut }) {
  const [share, setShare] = useState(undefined);
  const [open, setOpen] = useState(false);
  const [handle, setHandle] = useState('');
  const [name, setName] = useState('');
  const [levels, setLevels] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (signedOut) return undefined;
    let current = true;
    loadShare()
      .then((found) => {
        if (!current) return;
        setShare(found);
        setHandle(found ? found.handle : cleanHandle(suggestedHandle || ''));
        setName(found ? found.name : '');
        setLevels(found ? found.levels : false);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [suggestedHandle, signedOut]);

  if (share === undefined && !signedOut) return null;

  const say = (text) => setNotice({ id: Date.now(), content: text, onDismiss: () => setNotice(null) });

  const link = share ? `${window.location.origin}${sharePath(share.handle)}` : null;
  const changed = share && (handle !== share.handle || name.trim() !== share.name || levels !== share.levels);

  async function save(event) {
    event.preventDefault();
    const wanted = cleanHandle(handle);
    setHandle(wanted);
    const invalid = handleProblem(wanted);
    if (invalid) {
      setProblem(invalid);
      return;
    }
    setBusy(true);
    setProblem(null);
    setNotice(null);
    const result = await saveShare(
      { handle: wanted, name: name.trim().slice(0, SHARE_NAME_MAX), levels },
      Boolean(share),
    );
    setBusy(false);
    if (result.error === 'taken') setProblem('Someone already has that one. Try another.');
    else if (result.error) setProblem("That didn't save. Check your connection and try again.");
    else {
      say(share ? 'Saved.' : 'Your bar is shared.');
      setShare(result.share);
      setName(result.share.name);
    }
  }

  async function stop() {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    const stopped = await stopShare();
    setBusy(false);
    if (!stopped) {
      setProblem("That didn't save. Check your connection and try again.");
      return;
    }
    setShare(null);
    say('Sharing is off. The link no longer works.');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      say('Link copied.');
      trackEvent('bar_share', { share_action: 'copy' });
    } catch {
      say('Copy the link from the box.');
    }
  }

  const toggle = (
    <button
      type="button"
      className={`${share ? 'button-primary' : 'button-secondary'} ${styles.toggle}`}
      aria-label={share ? 'Sharing is on. Sharing options' : 'Share my bar'}
      aria-haspopup="dialog"
      onClick={() => setOpen(true)}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{share ? 'Sharing on' : 'Share'}</span>
    </button>
  );

  if (signedOut) {
    return (
      <div className={styles.share}>
        {toggle}
        {open && (
          <Modal title="Share my bar" onClose={() => setOpen(false)}>
            <div className={styles.panel}>
              <p>
                Sign in to share your bar. You get a link that shows your bottles and what you can make with them, and
                nobody else can change anything.
              </p>
              <div className={styles.actions}>
                <button type="button" onClick={() => openSignIn({ trigger: 'share_bar' })}>
                  Sign in
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  }

  return (
    <div className={styles.share}>
      {toggle}

      {open && (
        <Modal
          title={share ? 'Sharing my bar' : 'Share my bar'}
          toast={notice}
          onClose={() => {
            setOpen(false);
            setNotice(null);
          }}
        >
          <form className={styles.panel} onSubmit={save}>
            <p>
              {share
                ? 'Anyone with your link can see your bottles and what you can make with them.'
                : 'Turn on a link that shows your bottles and what you can make with them. Anyone with the link can see it.'}{' '}
              It never shows where you keep bottles or your email, and nobody can change anything.
            </p>

            {share && (
              <div className={styles.link}>
                <input
                  type="text"
                  readOnly
                  value={link}
                  aria-label="Your link"
                  onFocus={(event) => event.target.select()}
                />
                <button type="button" onClick={copy}>
                  Copy
                </button>
                <a href={sharePath(share.handle)} target="_blank" rel="noopener">
                  View
                </a>
              </div>
            )}

            <label className={styles.field}>
              <span>Link</span>
              <span className={styles.address}>
                <span>{window.location.host}/bar/</span>
                <input
                  type="text"
                  value={handle}
                  maxLength={SHARE_HANDLE_MAX}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  onChange={(event) => {
                    setProblem(null);
                    setHandle(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                  }}
                />
              </span>
            </label>
            {share && handle !== share.handle && (
              <p className={styles.hint}>Changing this breaks the link you&apos;ve already shared.</p>
            )}

            <label className={styles.field}>
              <span>Page title (optional)</span>
              <input
                type="text"
                value={name}
                maxLength={SHARE_NAME_MAX}
                placeholder="Bonnie's home bar"
                onChange={(event) => setName(event.target.value)}
              />
            </label>

            <label className={styles.check}>
              <input type="checkbox" checked={levels} onChange={(event) => setLevels(event.target.checked)} />
              Show how many of each bottle I have and how full they are
            </label>

            {problem && (
              <p className={styles.problem} role="alert">
                {problem}
              </p>
            )}

            <div className={styles.actions}>
              {(!share || changed) && (
                <button type="submit" disabled={busy}>
                  {share ? 'Save changes' : 'Turn on sharing'}
                </button>
              )}
              {share && (
                <button type="button" className={styles.stop} disabled={busy} onClick={stop}>
                  Stop sharing
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
