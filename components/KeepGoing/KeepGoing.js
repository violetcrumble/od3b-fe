import Image from 'next/image';
import Link from 'next/link';
import styles from './KeepGoing.module.scss';

export default function KeepGoing({ items }) {
  if (!items?.length) return null;

  return (
    <nav className={styles['keep-going']} aria-labelledby="keep-going-heading">
      <h2 id="keep-going-heading" className="text-brand-teal">
        Keep going
      </h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>
              {item.imageUrl && (
                <span className={styles.photo} aria-hidden="true">
                  <Image
                    src={item.imageUrl}
                    alt=""
                    fill
                    sizes="(max-width: 599px) 96px, (max-width: 1199px) 30vw, 320px"
                  />
                </span>
              )}
              <span className={styles.text}>
                <span className={styles.kind}>{item.kind}</span>
                <span className={styles.title}>{item.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
