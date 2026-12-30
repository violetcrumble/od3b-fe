import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../components/ContentWrapper.js';
import Breadcrumb from '../components/Breadcrumb/Breadcrumb';
import SITE_URL from '../utils/siteUrl';

const LAST_UPDATED = 'December 30, 2026';
const CONTACT_EMAIL = 'bonnie@cocktailunderground.com';

export default function Privacy() {
  const description =
    'What Cocktail Underground collects, why, who helps us run the site, and how to delete your account.';

  return (
    <ContentWrapper>
      <Head>
        <title>Privacy - Cocktail Underground</title>
        <meta name="description" content={description} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/privacy`} />
        <meta property="og:title" content="Privacy - Cocktail Underground" />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={description} />
      </Head>

      <div className="constrained-content">
        <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'Privacy' }]} />

        <h1 className="text-brand-purple">Privacy</h1>
        <p>
          <em>Last updated {LAST_UPDATED}</em>
        </p>
        <p>
          Cocktail Underground is a one-person site. Here&apos;s what it collects and why, in plain words. You can read
          every recipe and review without an account.
        </p>

        <h2 className="text-brand-teal">If you create an account</h2>
        <p>An account is optional. It lets you save favorite recipes and keep a list of what&apos;s in your bar.</p>
        <p>
          You can try My Bar without one. The bottles you add and the items you tick are kept in your browser on that
          device until you sign in, when they&apos;re added to your account.
        </p>
        <ul>
          <li>
            <strong>What&apos;s stored: </strong>your email address, the recipes you save, the recipes you rate, and
            what you put in My Bar: the bottles you add (the names you pick or type, their size, how many, how full they
            are, and any location you give them) and the items you tick. If you sign in with Google, Google also passes
            along the name and profile picture on your Google account. We use your first name to say hi in the menu, and
            only you see it. We don&apos;t show or use the picture.
          </li>
          <li>
            <strong>What it&apos;s used for: </strong>signing you in and showing your saved things back to you.
            That&apos;s all. Creating an account doesn&apos;t add you to the newsletter unless you tick that box.
          </li>
          <li>
            <strong>Sharing your bar: </strong>your bar is private unless you turn on sharing in My Bar. That makes a
            page anyone with the link can see, showing your bottles, the items you&apos;ve ticked, the recipes they
            make, and a title if you give it one. It shows how many bottles you have and how full they are only if you
            choose that. It never shows your email or where you keep your bottles. Stop sharing and the link stops
            working straight away.
          </li>
          <li>
            <strong>No passwords: </strong>you sign in with a link sent to your email or with Google, so we never see or
            store a password.
          </li>
          <li>
            <strong>Deleting it: </strong>use <em>Delete my account</em> at the bottom of{' '}
            <Link href="/account/my-bar">My Bar</Link> or <Link href="/account/favorites">My Favorites</Link>. It
            removes your login and everything saved with it from the site straight away. Backup copies we keep in case
            something breaks are deleted within 30 days. Star ratings you gave stay in each recipe&apos;s total, but
            they&apos;re no longer tied to you. You can also email us and we&apos;ll do it for you.
          </li>
          <li>
            <strong>Age: </strong>accounts are for people 21 and older.
          </li>
        </ul>

        <h2 className="text-brand-teal">The newsletter</h2>
        <p>
          If you sign up, your email address is kept by our newsletter service so we can send you issues. Every issue
          has an unsubscribe link.
        </p>

        <h2 className="text-brand-teal">Visiting the site</h2>
        <ul>
          <li>
            <strong>Analytics: </strong>we use Google Analytics to see which pages get read and which links get clicked.
            It uses cookies and doesn&apos;t tell us who you are.
          </li>
          <li>
            <strong>How pages get used: </strong>we use Microsoft Clarity to see how people move through a page, like
            how far they scroll and what they tap. It records scrolling, clicks and taps, and hides anything typed into
            a form. On account pages and shared bar pages it also hides the words on the page, so your name, your
            bottles, and your recipes aren&apos;t recorded. It uses cookies and doesn&apos;t tell us who you are.
          </li>
          <li>
            <strong>Recipe ratings: </strong>a star rating is added to that recipe&apos;s total without your name. To
            stop repeat votes we keep a scrambled marker made from your internet address and the date. It changes every
            day and can&apos;t be turned back into your address. If you&apos;re signed out, your browser remembers which
            star you picked so the page can show it next time. If you&apos;re signed in, your rating is saved to your
            account so you can see it and change it later. If you rated recipes in this browser before signing in, those
            ratings move to your account when you sign in.
          </li>
          <li>
            <strong>Your browser: </strong>if you close a banner, your browser remembers that so it doesn&apos;t keep
            coming back. If you sign in, your browser keeps you signed in until you sign out. Neither is used to track
            you.
          </li>
          <li>
            <strong>Your location: </strong>on THC pages we use your internet address to work out which US state
            you&apos;re probably in, so we can show a notice that applies there. We don&apos;t save it on our side, and
            your browser only remembers the state until you close the tab.
          </li>
          <li>
            <strong>Videos: </strong>recipe videos are YouTube embeds in YouTube&apos;s privacy-enhanced mode. YouTube
            doesn&apos;t set its cookies until you press play.
          </li>
          <li>
            <strong>Affiliate links: </strong>some links go to Amazon and to brands we work with. If you buy through
            one, we may earn a commission, and that store may set its own cookies to track the sale. What you do on
            their sites is covered by their privacy policies. There&apos;s more on how that works on the{' '}
            <Link href="/disclosure">how this site makes money</Link> page.
          </li>
        </ul>

        <h2 className="text-brand-teal">Who helps run this</h2>
        <p>These companies handle data for us so the site can work. We don&apos;t sell your information to anyone.</p>
        <ul>
          <li>Supabase: stores accounts, favorites, My Bar and recipe ratings</li>
          <li>Google: sign-in with Google, site analytics, and YouTube for the videos</li>
          <li>Microsoft: Clarity, to see how pages get used</li>
          <li>Resend: sends the sign-in emails</li>
          <li>Beehiiv: sends the newsletter</li>
          <li>Vercel: hosts the site</li>
          <li>Cloudinary: serves the photos</li>
        </ul>

        <h2 className="text-brand-teal">Questions</h2>
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> to ask what we hold about you, to have it
          removed, or about anything else on this page.
        </p>
      </div>
    </ContentWrapper>
  );
}
