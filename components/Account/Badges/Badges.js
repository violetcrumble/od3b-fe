import { BADGE_GROUPS } from '../../../utils/barBadges';
import styles from './Badges.module.scss';

const ICONS = {
  bottles: (
    <>
      <path d="M10 2h4v5l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10l2-3z" />
      <path d="M8 14h8" />
    </>
  ),
  recipes: (
    <>
      <path d="M4 4h16a8 8 0 0 1-16 0z" />
      <path d="M12 12v8M8 21h8" />
    </>
  ),
};

export function BadgePin({ badge, size = 'large', locked = false }) {
  return (
    <span className={`${styles.pin} ${styles[badge.kind]} ${styles[size]} ${locked ? styles.locked : ''}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {ICONS[badge.kind]}
      </svg>
      {size === 'large' && badge.goal > 1 && <b aria-hidden="true">{badge.goal}</b>}
    </span>
  );
}

export function BadgeRow({ badges, onSeeAll }) {
  const earned = badges.filter((badge) => badge.earned);
  const next = badges.find((badge) => !badge.earned);
  const top = BADGE_GROUPS.map((group) => earned.filter((badge) => badge.kind === group.kind).at(-1)).filter(Boolean);
  return (
    <section className={styles.row} aria-label="Badges">
      <span className={styles.pins}>
        {top.map((badge) => (
          <span key={badge.id} className={styles.top}>
            <BadgePin badge={badge} size="small" />
            <span>{badge.name}</span>
          </span>
        ))}
      </span>
      <span className={styles.next}>
        <strong>
          {earned.length} of {badges.length} badges.
        </strong>{' '}
        {next ? `Next: ${next.name} (${next.have} of ${next.goal}).` : 'You have them all.'}
      </span>
      <button type="button" aria-haspopup="dialog" onClick={onSeeAll}>
        See all badges
      </button>
    </section>
  );
}

export function BadgeList({ badges }) {
  return (
    <div className={styles.list}>
      {BADGE_GROUPS.map((group) => (
        <section key={group.kind}>
          <h3>{group.title}</h3>
          <ul>
            {badges
              .filter((badge) => badge.kind === group.kind)
              .map((badge) => (
                <li key={badge.id} className={badge.earned ? undefined : styles.waiting}>
                  <BadgePin badge={badge} locked={!badge.earned} />
                  <strong>{badge.name}</strong>
                  <span className={styles.note}>{badge.note}</span>
                  {badge.earned ? (
                    <span className="sr-only">Earned</span>
                  ) : (
                    <>
                      <span className={styles.note}>
                        {badge.have} of {badge.goal}
                      </span>
                      <span className={styles.bar} aria-hidden="true">
                        <i style={{ width: `${(badge.have / badge.goal) * 100}%` }} />
                      </span>
                    </>
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function BadgeEarned({ badge, more, after = false }) {
  return (
    <span className={`${styles.earned} ${after ? styles.after : ''}`}>
      <BadgePin badge={badge} size="small" />
      <span>
        <small>New badge</small>
        <strong>{badge.name}</strong>
        <span>
          {badge.note}.{more > 0 && ` Plus ${more} more.`}
        </span>
      </span>
    </span>
  );
}

export function BadgeToast({ badge, more, onDismiss, onSeeAll }) {
  return (
    <div className={styles.toast} role="status">
      <BadgeEarned badge={badge} more={more} />
      <button type="button" className={styles.see} aria-haspopup="dialog" onClick={onSeeAll}>
        See all
      </button>
      <button type="button" className={styles.close} aria-label="Dismiss" onClick={onDismiss}>
        <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
          <path d="M3 3l12 12M15 3L3 15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
