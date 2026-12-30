import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import ContentWrapper from '../components/ContentWrapper';
import { accountsEnabled } from '../utils/accountStore';
import styles from '../styles/pages/NotFound.module.scss';

export default function NotFound() {
  return (
    <ContentWrapper>
      <Head>
        <title>Cocktail Underground - Page Not Found</title>
        <meta name="robots" content="noindex" />
      </Head>

      <div className={`${styles['not-found']} constrained-content`}>
        <span className={styles['skull-badge']}>
          <Image src="/logo-skull-only.svg" alt="" width="82" height="107" unoptimized />
        </span>
        <h1>404: This page got 86&apos;d</h1>
        <p>Whatever you were after is off the menu. Maybe it moved, maybe the link had one too many.</p>
        <p>Either way, the bar is still open.</p>

        <form className={styles.search} action="/cocktail-recipes" method="get" role="search">
          <label htmlFor="not-found-search">Looking for a drink?</label>
          <div className={styles['search-row']}>
            <input id="not-found-search" type="search" name="q" placeholder="Search recipes..." />
            <button type="submit">Search</button>
          </div>
        </form>

        <div className={styles.links}>
          <Link className="button-primary" href="/cocktail-recipes">
            Cocktail Recipes
          </Link>
          <Link className="button-primary" href="/blog">
            Articles
          </Link>
          <Link className="button-primary" href="/alcohol-alternatives">
            Alcohol Alternatives
          </Link>
          <Link className="button-primary" href="/home-bar-supplies">
            Shop
          </Link>
          {accountsEnabled && (
            <Link className="button-primary" href="/account/my-bar" prefetch={false}>
              My Bar
            </Link>
          )}
          <Link className="button-primary" href="/">
            Homepage
          </Link>
        </div>
      </div>
    </ContentWrapper>
  );
}
