import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import ContentWrapper from '../components/ContentWrapper.js';
import Breadcrumb from '../components/Breadcrumb/Breadcrumb';
import SocialLinks from '../components/SocialLinks/SocialLinks';
import breadcrumbJsonLd from '../utils/breadcrumbJsonLd';
import { BONNIE } from '../utils/authorSchema';
import SITE_URL from '../utils/siteUrl';
import styles from '../styles/pages/About.module.scss';

// DRAFT WORDING (2026-12-06) for Bonnie to rewrite in her own words. Lines in
// [square brackets] are questions for her and must be gone before this ships.
const CONTACT_EMAIL = 'bonnie@cocktailunderground.com';
const PAGE_TITLE = 'About Cocktail Underground and Bonnie Mellott';
const PAGE_DESCRIPTION =
  'Cocktail Underground is Bonnie Mellott, a home bar in a basement, and a YouTube channel making cocktails on camera since 2021.';

// AboutPage plus the same Person record every recipe, post and review points
// its author at, so search and AI engines can connect them to one real person.
const ABOUT_JSON_LD = {
  __html: JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url: `${SITE_URL}/about`,
    name: PAGE_TITLE,
    mainEntity: { ...BONNIE, image: `${SITE_URL}/bonnie-mellott-about-large.jpg`, email: CONTACT_EMAIL },
  }),
};

export default function About() {
  return (
    <ContentWrapper>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/about`} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:type" content="profile" />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/about`} />
        <meta property="og:site_name" content="Cocktail Underground" />
        <script type="application/ld+json" dangerouslySetInnerHTML={ABOUT_JSON_LD} key="about-jsonld" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={breadcrumbJsonLd([{ name: 'Home', url: '/' }, { name: 'About' }])}
          key="breadcrumb-jsonld"
        />
      </Head>

      <div className="constrained-content">
        <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'About' }]} />

        <div className={styles.intro}>
          <div className={styles['intro-text']}>
            <h1 className="text-brand-purple">Hi, I&apos;m Bonnie</h1>
            <p>
              Cocktail Underground is me, a home bar in my basement, and a camera. I started the channel in 2021 as One
              Drink Three Bars, and the idea was that I&apos;d go to three different bars, order the same drink, and
              compare them.
            </p>
            <p>
              I was still working in tech back then and needed a creative outlet, something that was just mine without
              all the scrum meetings. I also wanted to get better at public speaking and video editing. It started out
              as a hobby, and now it&apos;s mostly me making drinks in my basement on camera. Every recipe on this site
              is one I&apos;ve made and filmed, and most of them have a video on{' '}
              <a href="https://www.youtube.com/@CocktailUnderground" target="_blank" rel="noopener noreferrer">
                the YouTube channel
              </a>
              .
            </p>
          </div>
          <Image
            src="/bonnie-mellott-about-large.jpg"
            alt="Bonnie Mellott at her home bar"
            width={280}
            height={280}
            className={styles.photo}
            priority
            unoptimized
          />
        </div>

        <h2 className="text-brand-teal">What you&apos;ll find here</h2>
        <ul>
          <li>
            <Link href="/cocktail-recipes">Cocktail recipes</Link>, classics and my own riffs, each with the video
          </li>
          <li>
            <Link href="/reviews">Reviews</Link> of bar gear and drinks, all used on my own bar
          </li>
          <li>
            <Link href="/blog">Articles</Link> on glassware, techniques and what to stock
          </li>
          <li>
            <Link href="/home-bar-supplies">The Shop</Link>, the tools on my own bar
          </li>
        </ul>

        <h2 className="text-brand-teal">How I test things</h2>
        <p>
          If a review says I tested something, I used it on my bar, usually on camera. When a brand sends me something
          for free, the review says so. The site earns money from affiliate links, and the{' '}
          <Link href="/disclosure">how this site makes money</Link> page spells out how that works.
        </p>

        <h2 id="contact" className="text-brand-teal">
          Get in touch
        </h2>
        <p>
          Email me at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Brands, that&apos;s the address for
          samples and collabs too. You can also find me here:
        </p>
        <div className={styles.socials}>
          <SocialLinks />
        </div>
      </div>
    </ContentWrapper>
  );
}
