import Link from 'next/link';
import Image from 'next/image';
import NavMenu from './NavMenu/NavMenu';

import styles from './Header.module.scss';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles['header-inner']}>
        <Link href="/" aria-label="Cocktail Underground home">
          <Image src="/logo-skull-only.svg" alt="" width="65" height="85" className={styles.logo} unoptimized />
          <div className={styles['logo-text']}>Cocktail Underground</div>
        </Link>
        <NavMenu />
      </div>
    </header>
  );
}
