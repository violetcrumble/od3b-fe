import Link from 'next/link';
import Band from '../Shop/Band';
import styles from './Articles.module.scss';

// The "Look It Up" band on the Articles page: reference pages people come
// back to. links is a list of { href, title, note }. variant is the band
// color (see Shop/Band.js).
export default function LookItUp({ links, variant = 'night' }) {
  if (!links?.length) return null;

  return (
    <Band variant={variant}>
      <h2>Look It Up</h2>
      <p>The pages I keep updated, for when you need a quick answer.</p>

      <ul className={styles['reference-links']}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={styles['reference-link']}>
              <span className={styles['reference-title']}>{link.title}</span>
              <span className={styles['reference-note']}>{link.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Band>
  );
}
