import Image from 'next/image';
import Link from 'next/link';
import styles from './HubCard.module.scss';

export default function HubCard({ hub }) {
  if (!hub) return null;

  return (
    <aside className={styles['hub-card']} aria-labelledby="hub-card-label">
      <Link href={hub.href}>
        {hub.imageUrl && (
          <span className={styles.photo} aria-hidden="true">
            <Image src={hub.imageUrl} alt="" fill sizes="(max-width: 599px) 96px, 220px" />
          </span>
        )}
        <span className={styles.text}>
          <span id="hub-card-label" className={styles.label}>
            This drink is in the guide
          </span>
          <span className={styles.title}>{hub.title}</span>
          {hub.snippet && <span className={styles.snippet}>{hub.snippet}</span>}
        </span>
      </Link>
    </aside>
  );
}
