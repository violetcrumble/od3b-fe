import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import ContentWrapper from '../components/ContentWrapper';
import NewsletterSignup from '../components/NewsletterSignup/NewsletterSignup';
import Breadcrumb from '../components/Breadcrumb/Breadcrumb';
import { GET_AFFILIATE_DISCOUNTS } from '../graphql/queries';
import { strapiQueryCached } from '../utils/strapiQuery';
import affiliateLink from '../utils/affiliateLink';
import { PARTNER_CATEGORIES, partnersInCategory } from '../utils/partnerCategory';
import SITE_URL from '../utils/siteUrl';
import thcStyles from '../styles/pages/THC.module.scss';
import styles from '../styles/pages/Discounts.module.scss';

const PAGE_TITLE = 'Discount Codes for Alcohol Alternatives | Cocktail Underground';
const PAGE_DESCRIPTION =
  'Discount codes and links for the alcohol-free drink brands Cocktail Underground works with: kava, functional sodas, and booze-free cocktails.';

export async function getStaticProps() {
  const data = await strapiQueryCached(GET_AFFILIATE_DISCOUNTS);

  return {
    props: {
      partners: partnersInCategory(data.affiliatePartners, PARTNER_CATEGORIES.drinks),
    },
  };
}

function CopyCodeButton({ code }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className={styles['copy-btn']}
      onClick={() => {
        navigator.clipboard
          ?.writeText(code)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          })
          .catch(() => {});
      }}
    >
      {copied ? 'Copied!' : 'Copy code'}
    </button>
  );
}

export default function Discounts({ partners }) {
  return (
    <ContentWrapper>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/discounts`} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/discounts`} />
      </Head>
      <div className={`${thcStyles['thc-page']} constrained-content`}>
        <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'Discount Codes' }]} />

        <h1 className="text-brand-purple">Discount Codes for Alcohol Alternatives</h1>

        <p>
          These are the alcohol-free drink brands we work with. Where we have a code, it&apos;s on the card. So far
          we&apos;ve written up <Link href="/blog/kava-drinks">kava drinks</Link>, and we&apos;ll add notes on the rest
          as we try them. To see what&apos;s in each one, check the{' '}
          <Link href="/glossary/functional-beverages">functional drinks glossary</Link>.
        </p>
        <p>
          The links on this page are affiliate links. We may earn a commission if you buy through one, at no extra cost
          to you.
        </p>

        <div className={styles['discount-list']}>
          {partners.map((partner) => (
            <div key={partner.name} className={styles['discount-card']}>
              <div className={styles['discount-card-top']}>
                <div className={styles['discount-card-text']}>
                  <h2 className="text-brand-teal">
                    {partner.name}
                    {partner.discountCode ? ' Discount Code' : ''}
                  </h2>
                  {partner.discountDetails && <p className={styles.deal}>{partner.discountDetails}</p>}
                  <p>{partner.blurb}</p>
                </div>
                {partner.photoUrl && (
                  <div className={styles['discount-card-photo']}>
                    <Image src={partner.photoUrl} alt={partner.name} fill sizes="84px" />
                  </div>
                )}
              </div>

              {partner.discountCode ? (
                <div className={styles['code-row']}>
                  <span className={styles.code}>{partner.discountCode}</span>
                  <CopyCodeButton code={partner.discountCode} />
                </div>
              ) : partner.discountDetails ? (
                <p className={styles['no-code']}>No code needed. Your discount is applied through our link.</p>
              ) : null}

              {partner.reviewUrl && (
                <Link className={styles['review-link']} href={partner.reviewUrl}>
                  Read our full {partner.name} review
                </Link>
              )}

              <a
                className={styles['cta-link']}
                href={affiliateLink(partner.baseUrl, {
                  medium: 'discounts_page',
                  campaign: 'drink_discounts',
                  content: partner.name.toLowerCase().replace(/\s+/g, '_'),
                })}
                target="_blank"
                rel="sponsored noopener noreferrer"
              >
                {partner.cta}
              </a>
            </div>
          ))}
        </div>

        <NewsletterSignup />
      </div>
    </ContentWrapper>
  );
}
