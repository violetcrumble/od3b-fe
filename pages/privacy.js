import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../components/ContentWrapper.js';
import Breadcrumb from '../components/Breadcrumb/Breadcrumb';
import SITE_URL from '../utils/siteUrl';

// DRAFT WORDING (2026-12-06) for the site as it is before accounts launch.
// login-mvp carries a longer version of this page (accounts, Supabase, Resend,
// the daily rating marker). When login-mvp merges, take its version and keep
// the YouTube and browser storage lines from this one. Keep it true to what the
// site really does: if a service is added or dropped, update this page.
const LAST_UPDATED = 'December 6, 2026';
const CONTACT_EMAIL = 'bonnie@cocktailunderground.com';

export default function Privacy() {
  const description = 'What Cocktail Underground collects when you visit, why, and who helps run the site.';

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
<<<<<<< HEAD
          Cocktail Underground is a one-person site. Here&apos;s what it collects and why, in plain words. You can read
          every recipe and review without an account.
        </p>

        <h2 className="text-brand-teal">If you create an account</h2>
        <p>An account is optional. It lets you save favorite recipes and keep a list of what&apos;s in your bar.</p>
        <p>
          You can try My Bar without one. What you tick is kept in your browser on that device until you sign in, when
          it&apos;s added to your account.
        </p>
        <ul>
          <li>
            <strong>What&apos;s stored:</strong> your email address, the recipes you save, the recipes you rate, and the
            items you tick in My Bar. If you sign in with Google, Google also passes along the name and profile picture
            on your Google account. We use your first name to say hi in the menu, and only you see it. We don&apos;t
            show or use the picture.
          </li>
          <li>
            <strong>What it&apos;s used for:</strong> signing you in and showing your saved things back to you.
            That&apos;s all. Creating an account doesn&apos;t add you to the newsletter unless you tick that box.
          </li>
          <li>
            <strong>No passwords:</strong> you sign in with a link sent to your email or with Google, so we never see or
            store a password.
          </li>
          <li>
            <strong>Deleting it:</strong> use <em>Delete my account</em> at the bottom of{' '}
            <Link href="/account/my-bar">My Bar</Link> or <Link href="/account/favorites">My Favorites</Link>. It
            removes your login and everything saved with it straight away. Star ratings you gave stay in each
            recipe&apos;s total, but they&apos;re no longer tied to you. You can also email us and we&apos;ll do it for
            you.
          </li>
          <li>
            <strong>Age:</strong> accounts are for people 21 and older.
          </li>
        </ul>

=======
          Cocktail Underground is a one-person site. Here&apos;s what it collects and why, in plain words. There are no
          accounts, and you can read every recipe and review without giving us anything.
        </p>

>>>>>>> main
        <h2 className="text-brand-teal">The newsletter</h2>
        <p>
          If you sign up, your email address is kept by our newsletter service so we can send you issues. Every issue
          has an unsubscribe link.
        </p>

        <h2 className="text-brand-teal">Visiting the site</h2>
        <ul>
          <li>
            <strong>Analytics:</strong> we use Google Analytics to see which pages get read and which links get clicked.
            It uses cookies and doesn&apos;t tell us who you are.
          </li>
          <li>
<<<<<<< HEAD
            <strong>Recipe ratings:</strong> a star rating is added to that recipe&apos;s total without your name. To
            stop repeat votes we keep a scrambled marker made from your internet address and the date. It changes every
            day and can&apos;t be turned back into your address. If you&apos;re signed in, your rating is saved to your
            account so you can see it and change it later. If you rated recipes in this browser before signing in, those
            ratings move to your account when you sign in.
=======
            <strong>Recipe ratings:</strong> a star rating is added to that recipe&apos;s total without your name. Your
            browser remembers which star you picked so the page can show it next time. That stays on your device.
          </li>
          <li>
            <strong>Your browser:</strong> if you close a banner, your browser remembers that so it doesn&apos;t keep
            coming back. Nothing about it is sent to us.
          </li>
          <li>
            <strong>Videos:</strong> recipe videos are YouTube embeds in YouTube&apos;s privacy-enhanced mode. YouTube
            doesn&apos;t set its cookies until you press play.
>>>>>>> main
          </li>
          <li>
            <strong>Affiliate links:</strong> some links go to Amazon and to brands we work with. If you buy through
            one, we may earn a commission, and that store may set its own cookies to track the sale. What you do on
<<<<<<< HEAD
            their sites is covered by their privacy policies.
=======
            their sites is covered by their privacy policies. There&apos;s more on how that works on the{' '}
            <Link href="/disclosure">how this site makes money</Link> page.
>>>>>>> main
          </li>
        </ul>

        <h2 className="text-brand-teal">Who helps run this</h2>
        <p>These companies handle data for us so the site can work. We don&apos;t sell your information to anyone.</p>
        <ul>
<<<<<<< HEAD
          <li>Supabase: stores accounts, favorites, My Bar and recipe ratings</li>
          <li>Google: sign-in with Google, and site analytics</li>
          <li>Resend: sends the sign-in emails</li>
          <li>Beehiiv: sends the newsletter</li>
          <li>Vercel: hosts the site</li>
=======
          <li>Google: site analytics, and YouTube for the videos</li>
          <li>Beehiiv: sends the newsletter</li>
          <li>Vercel: hosts the site</li>
          <li>Cloudinary: serves the photos</li>
>>>>>>> main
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
