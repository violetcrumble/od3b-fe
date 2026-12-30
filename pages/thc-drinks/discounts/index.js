import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../../../components/ContentWrapper';
import NewsletterSignup from '../../../components/NewsletterSignup/NewsletterSignup';
import PartnerCards from '../../../components/PartnerCards/PartnerCards';
import { GET_AFFILIATE_DISCOUNTS } from '../../../graphql/queries';
import { strapiQueryCached } from '../../../utils/strapiQuery';
import { PARTNER_CATEGORIES, partnersInCategory } from '../../../utils/partnerCategory';
import SITE_URL from '../../../utils/siteUrl';
import thcStyles from '../../../styles/pages/THC.module.scss';
import styles from '../../../styles/pages/Discounts.module.scss';
import Breadcrumb from '../../../components/Breadcrumb/Breadcrumb';

export async function getStaticProps() {
  const data = await strapiQueryCached(GET_AFFILIATE_DISCOUNTS);

  return {
    props: {
      partners: partnersInCategory(data.affiliatePartners, PARTNER_CATEGORIES.thc),
    },
  };
}

export default function THCDiscounts({ partners }) {
  return (
    <ContentWrapper>
      <Head>
        <title>Cocktail Underground - THC Drinks - Discount Codes</title>
        <meta
          name="description"
          content="THC drink discount codes from brands we've tested. Most of our partner brands stopped taking online orders when the federal hemp ban took effect December 11, 2026."
        />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/thc-drinks/discounts`} />
      </Head>
      <div className={`${thcStyles['thc-page']} constrained-content`}>
        <Breadcrumb
          items={[{ name: 'Home', url: '/' }, { name: 'THC Drinks', url: '/thc-drinks' }, { name: 'Discount Codes' }]}
        />

        <h1 className="text-brand-purple">THC Drink Discount Codes</h1>

        <p>
          Most of the THC drink brands we partnered with stopped taking online orders around December 11, 2026, when the
          federal hemp ban took effect. Any brand that&apos;s still shipping is listed here, along with where it ships.
          If another one reopens, it goes back up here too, with our review so you can read our honest take before you
          buy.
        </p>
        <p>
          This site contains product affiliate links. We may receive a commission if you make a purchase after clicking
          on one of these links.
        </p>

        {partners.length === 0 && (
          <div className={styles['no-discounts']}>
            <h2 className="text-brand-teal">No THC discount codes right now</h2>
            <p>
              Every brand that was on this page has stopped taking orders, so there&apos;s nothing to link to at the
              moment. We&apos;ll put codes back up if that changes.
            </p>
            <p>In the meantime:</p>
            <ul>
              <li>
                <Link href="/blog/where-thc-drinks-are-still-legal-after-december-11">
                  Where THC drinks are still legal
                </Link>{' '}
                after the ban
              </li>
              <li>
                <Link href="/alcohol-alternatives">Alcohol alternatives</Link> to drink instead
              </li>
              <li>
                <Link href="/discounts">Discount codes</Link> for our other partners
              </li>
            </ul>
          </div>
        )}

        <PartnerCards partners={partners} campaign="thc_discounts" medium="discounts_page" headingLevel="h2" />

        <NewsletterSignup />

        <p className={thcStyles['legal-note']}>
          Safety and legal note: THC products are intended for adults 21 and older. Effects vary by person and product.
          Start with a low dose, allow adequate time before consuming more, and do not drive after use. Laws and
          availability vary by location.
        </p>
      </div>
    </ContentWrapper>
  );
}
