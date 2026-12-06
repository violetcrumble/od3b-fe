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
          Cocktail Underground is a one-person site. Here&apos;s what it collects and why, in plain words. There are no
          accounts, and you can read every recipe and review without giving us anything.
        </p>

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
          </li>
          <li>
            <strong>Affiliate links:</strong> some links go to Amazon and to brands we work with. If you buy through
            one, we may earn a commission, and that store may set its own cookies to track the sale. What you do on
            their sites is covered by their privacy policies. There&apos;s more on how that works on the{' '}
            <Link href="/disclosure">how this site makes money</Link> page.
          </li>
        </ul>

        <h2 className="text-brand-teal">Who helps run this</h2>
        <p>These companies handle data for us so the site can work. We don&apos;t sell your information to anyone.</p>
        <ul>
          <li>Google: site analytics, and YouTube for the videos</li>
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
