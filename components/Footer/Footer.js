import SocialLinks from '../SocialLinks/SocialLinks';
import NewsletterSignup from '../NewsletterSignup/NewsletterSignup';
import Link from 'next/link';
import Image from 'next/image';
import styles from './Footer.module.scss';

var currentTime = new Date();

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles['footer-grid-main']}>
        <div className={styles['footer-brand']}>
          <Link href="/" className={styles.logo}>
            <Image
              src="/logo-skull-only.svg"
              alt="Cocktail Underground skull logo"
              width="52"
              height="68"
              unoptimized
            />
            <span>Cocktail Underground</span>
          </Link>
        </div>

        <nav className={styles['footer-nav']} aria-label="Explore">
          <h3>Explore</h3>
          <ul>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/cocktail-recipes">Cocktail Recipes</Link>
            </li>
            <li>
              <Link href="/blog">Articles</Link>
            </li>
            <li>
              <Link href="/home-bar-supplies">Shop</Link>
            </li>
            <li>
              <Link href="/reviews">Reviews</Link>
            </li>
            <li>
              {/* The storefront address carries no tag, so it's marked sponsored by hand.
                  That's also what gets its clicks counted as affiliate clicks. */}
              <a
                href="https://www.amazon.com/shop/onedrinkthree"
                target="_blank"
                rel="sponsored noopener"
                data-affiliate-placement="footer"
                data-affiliate-campaign="amazon-storefront"
              >
                Amazon Storefront
              </a>
            </li>
            <li>
              <Link href="/friends">Our Friends</Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
            <li>
              <Link href="/newsletter">Newsletter</Link>
            </li>
          </ul>
        </nav>

        <nav className={styles['footer-nav']} aria-label="Recipes by spirit">
          <h3>Recipes by Spirit</h3>
          <ul>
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
              <Link href="/cocktail-recipes/category/thc">THC Drink Recipes</Link>
            </li>
          </ul>
        </nav>

        <nav className={styles['footer-nav']} aria-label="Alcohol alternatives">
          <h3>Alcohol Alternatives</h3>
          <ul>
            <li>
              <Link href="/alcohol-alternatives">Alcohol Alternatives</Link>
            </li>
            <li>
              <Link href="/blog/thc-drink-alternatives">What to Drink Instead</Link>
            </li>
            <li>
              <Link href="/thc-drinks">THC Drinks</Link>
            </li>
            <li>
              <Link href="/thc-drinks/reviews">THC Drink Reviews</Link>
            </li>
            <li>
              <Link href="/thc-drinks/recipes">THC Drink Recipes</Link>
            </li>
            <li>
              <Link href="/thc-drinks/guides">THC Guides</Link>
            </li>
            <li>
              <Link href="/blog/kava-drinks">Kava Drinks</Link>
            </li>
            <li>
              <Link href="/glossary/functional-beverages">Functional Beverage Glossary</Link>
            </li>
            <li>
              <Link href="/blog/best-thc-drinks">Best THC Drinks</Link>
            </li>
          </ul>
        </nav>

        <div className={styles['footer-newsletter']}>
          <NewsletterSignup />
        </div>
      </div>

      <div className={styles['footer-social-copy']}>
        <SocialLinks />
        <p>Copyright &copy; {currentTime.getFullYear()} Cocktail Underground</p>
      </div>
      <p className={styles['footer-disclosure']}>
        As an Amazon Associate, Cocktail Underground earns from qualifying purchases.{' '}
        <Link href="/privacy">Privacy</Link> &middot; <Link href="/disclosure">Affiliate Disclosure</Link>
      </p>
    </footer>
  );
}
