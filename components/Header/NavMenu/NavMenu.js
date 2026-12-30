import Link from 'next/link';
import { useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { accountsEnabled, openSignIn, signOut, useAccount } from '../../../utils/accountStore';
import styles from './NavMenu.module.scss';

export default function NavMenu() {
  const { asPath } = useRouter();
  const { status, firstName } = useAccount();
  // 'loading' means a saved session was found and is being checked, so show
  // the account menu straight away instead of flashing "Sign in" first.
  const showAccount = status === 'signedIn' || status === 'loading';
  const showMyBarLink = accountsEnabled;
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const currentPath = asPath.split(/[?#]/)[0];
  const activeClass = (href) =>
    currentPath === href || currentPath.startsWith(`${href}/`) ? styles.active : undefined;

  const accountItem = (placement) => (
    <li className={`${styles['top-level-menu-item']} ${styles['account-top-menu']} ${styles[placement]}`}>
      {showAccount ? (
        <>
          <Link href="/account" className={styles['account-link']}>
            {firstName ? (
              <>
                Hi{' '}
                <span className={styles['account-name']} data-clarity-mask="true">
                  {firstName}
                </span>
              </>
            ) : (
              'Account'
            )}
            <span className={styles.chevron} aria-hidden="true">
              ▾
            </span>
          </Link>
          <ul className={styles['sub-menu']}>
            <li>
              <Link href="/account">My Account</Link>
            </li>
            <li>
              <Link href="/account/favorites">My Favorites</Link>
            </li>
            <li>
              <Link href="/account/my-bar" prefetch={false}>
                My Bar
              </Link>
            </li>
            <li>
              <button type="button" className={styles['menu-button']} onClick={signOut}>
                Sign out
              </button>
            </li>
          </ul>
        </>
      ) : (
        <button
          type="button"
          className={styles['menu-button']}
          onClick={() => {
            setOpen(false);
            openSignIn({ trigger: 'nav' });
          }}
        >
          Sign in
        </button>
      )}
    </li>
  );

  return (
    <nav
      className={styles['nav-menu']}
      aria-label="Main"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        setOpen(false);
        toggleRef.current?.focus();
      }}
      onBlur={(event) => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={toggleRef}
        className={`${styles['menu-icon']} ${open ? styles.open : ''}`}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="main-menu"
        onClick={() => setOpen(!open)}
      >
        <span className={styles.navicon}></span>
      </button>
      <ul
        id="main-menu"
        className={`${styles.menu} ${open ? styles.open : ''} ${showMyBarLink && !showAccount ? styles['six-items'] : ''}`}
        onClick={(event) => {
          if (event.target.closest('a')) setOpen(false);
        }}
      >
        {accountsEnabled && accountItem('account-narrow')}
        <li className={`${styles['top-level-menu-item']} ${styles['cocktail-recipes-top-menu']}`}>
          <Link href="/cocktail-recipes" className={activeClass('/cocktail-recipes')}>
            Cocktail Recipes
            <span className={styles.chevron} aria-hidden="true">
              ▾
            </span>
          </Link>
          <ul className={styles['sub-menu']}>
            <li>
              <Link href="/cocktail-recipes/category/tequila">Tequila Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/mezcal">Mezcal Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/whiskey">Whiskey Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/bourbon">Bourbon Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/rye-whiskey">Rye Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/cognac">Cognac Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/rum">Rum Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/cacha%C3%A7a">Cachaça Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/gin">Gin Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/vodka">Vodka Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/alcohol-free">Alcohol-Free Recipes</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes/category/thc">THC Cocktail Recipes</Link>
            </li>
          </ul>
        </li>
        <li className={`${styles['top-level-menu-item']} ${styles['thc-drinks-top-menu']}`}>
          <Link
            href="/alcohol-alternatives"
            className={
              activeClass('/alcohol-alternatives') ||
              activeClass('/thc-drinks') ||
              activeClass('/glossary/functional-beverages')
            }
          >
            Alcohol Alternatives
            <span className={styles.chevron} aria-hidden="true">
              ▾
            </span>
          </Link>
          <ul className={styles['sub-menu']}>
            <li>
              <Link href="/blog/kava-drinks">Kava Drinks</Link>
            </li>
            <li>
              <Link href="/glossary/functional-beverages">Functional Drinks Glossary</Link>
            </li>
            <li>
              <Link href="/thc-drinks">THC Drinks</Link>
            </li>
            <li className={styles['wide-only']}>
              <Link href="/thc-drinks/reviews">THC Drink Reviews</Link>
            </li>
            <li className={styles['wide-only']}>
              <Link href="/thc-drinks/recipes">THC Drink Recipes</Link>
            </li>
            <li className={styles['wide-only']}>
              <Link href="/thc-drinks/guides">THC Guides</Link>
            </li>
            <li>
              <Link href="/home-bar-supplies#partners">Shop My Partners</Link>
            </li>
          </ul>
        </li>
        <li className={`${styles['top-level-menu-item']} ${styles['articles-top-menu']}`}>
          <Link href="/blog" className={activeClass('/blog') || activeClass('/reviews')}>
            Articles
            <span className={styles.chevron} aria-hidden="true">
              ▾
            </span>
          </Link>
          <ul className={styles['sub-menu']}>
            <li className={styles['wide-only']}>
              <Link href="/blog">All Articles</Link>
            </li>
            <li>
              <Link href="/blog#buying-guides">Buying Guides</Link>
            </li>
            <li>
              <Link href="/reviews">Reviews</Link>
            </li>
          </ul>
        </li>
        <li className={styles['top-level-menu-item']}>
          <Link href="/home-bar-supplies" className={activeClass('/home-bar-supplies')}>
            Shop
          </Link>
        </li>
        {showMyBarLink && (
          <li className={`${styles['top-level-menu-item']} ${showAccount ? styles['my-bar-signed-in'] : ''}`}>
            <Link href="/account/my-bar" prefetch={false} className={activeClass('/account/my-bar')}>
              My Bar
            </Link>
          </li>
        )}
        {accountsEnabled && accountItem('account-wide')}
        <li className={`${styles['top-level-menu-item']} ${styles['search-item']}`}>
          <Link href="/search" className={activeClass('/search')} prefetch={false}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="10.5" cy="10.5" r="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
              <path d="M16 16l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span className={styles['search-label']}>Search</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
