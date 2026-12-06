import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../components/ContentWrapper.js';
import Breadcrumb from '../components/Breadcrumb/Breadcrumb';
import breadcrumbJsonLd from '../utils/breadcrumbJsonLd';
import SITE_URL from '../utils/siteUrl';

// DRAFT WORDING (2026-12-06) for Bonnie to edit. Lines in [square brackets] are
// questions for her and must be gone before this ships. Every promise on this
// page has to stay true: if the way reviews or deals work changes, change it here.
const LAST_UPDATED = 'December 6, 2026';
const PAGE_TITLE = 'How Cocktail Underground Makes Money';
const PAGE_DESCRIPTION =
  'How Cocktail Underground earns money from affiliate links and brand deals, how free samples are handled, and how products get tested.';

export default function Disclosure() {
  return (
    <ContentWrapper>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/disclosure`} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/disclosure`} />
        <meta property="og:site_name" content="Cocktail Underground" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={breadcrumbJsonLd([
            { name: 'Home', url: '/' },
            { name: 'How This Site Makes Money' },
          ])}
          key="breadcrumb-jsonld"
        />
      </Head>

      <div className="constrained-content">
        <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'How This Site Makes Money' }]} />

        <h1 className="text-brand-purple">How this site makes money</h1>
        <p>
          <em>Last updated {LAST_UPDATED}</em>
        </p>
        <p>
          Everything here is free to read, and it&apos;s just me running it, so here&apos;s how the bills get paid and
          what that does and doesn&apos;t change.
        </p>

        <h2 className="text-brand-teal">Affiliate links</h2>
        <p>
          Some links on this site are affiliate links. If you click one and buy something, the store pays me a
          commission. It doesn&apos;t cost you anything extra. As an Amazon Associate, Cocktail Underground earns from
          qualifying purchases, and I&apos;m also in affiliate programs with some of the brands I write about. Pages
          with affiliate links say so near the top.
        </p>
        <p>When a brand gives me a discount code for you, using it earns me a commission too.</p>

        <h2 className="text-brand-teal">Free products and paid videos</h2>
        <p>
          Brands sometimes send me things to try. When a review or recipe uses something I got for free, the page says
          so. Once in a while a brand pays me to make a video, and those are labeled as sponsored on YouTube and on the
          site.
        </p>
        <p>
          Brands don&apos;t approve what I publish. ecozy is the only brand that&apos;s asked to see a video before it
          went up, and they didn&apos;t ask me to change anything.
        </p>

        <h2 className="text-brand-teal">How I test things</h2>
        <p>
          If I review it, I&apos;ve used it on my own bar, and the review says what I did with it and for how long. I
          recommend some things I&apos;m not an affiliate for, and I&apos;ll tell you when something isn&apos;t worth
          it, whether there&apos;s a commission in it or not.
        </p>

        <h2 className="text-brand-teal">Questions</h2>
        <p>
          If something here doesn&apos;t look right, <Link href="/about#contact">get in touch</Link>. There&apos;s more
          about what the site collects on the <Link href="/privacy">privacy page</Link>.
        </p>
      </div>
    </ContentWrapper>
  );
}
