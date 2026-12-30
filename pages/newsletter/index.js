import Seo from '../../components/Seo/Seo';
import ContentWrapper from '../../components/ContentWrapper';
import NewsletterSignup from '../../components/NewsletterSignup/NewsletterSignup';
import ThcAffiliateCTAs from '../../components/ThcAffiliateCTAs/ThcAffiliateCTAs';
import { GET_ALL_AFFILIATE_PARTNERS } from '../../graphql/queries';
import { strapiQueryCached } from '../../utils/strapiQuery';
import { PARTNER_CATEGORIES, partnersInCategory } from '../../utils/partnerCategory';
import styles from '../../styles/pages/BlogPost.module.scss';

export default function Newsletter({ affiliates }) {
  return (
    <ContentWrapper>
      <Seo
        title="Cocktail Underground - Newsletter Signup"
        description="Sign up for the Cocktail Underground newsletter: cocktail recipes, alcohol-free picks, and home bar finds every two weeks."
        path="/newsletter"
      />
      <div className={`${styles['blog-post-page']} constrained-content`}>
        <div className={styles['blog-post-content']}>
          <h1 className="text-brand-purple">The Cocktail Underground Newsletter</h1>

          <p>
            Every two weeks I send out a short email with new cocktail recipes, alcohol-free picks, discount codes, and
            the home bar gear I&apos;m actually using. No spam, and you can unsubscribe any time.
          </p>

          <NewsletterSignup />
        </div>

        <div className={styles['sidebar']}>
          <ThcAffiliateCTAs affiliates={affiliates} campaign="newsletter" />

          <p className={styles.disclaimer}>
            This site contains product affiliate links. We may receive a commission if you make a purchase after
            clicking on one of these links.
          </p>
        </div>
      </div>
    </ContentWrapper>
  );
}

export async function getStaticProps() {
  const affiliatesData = await strapiQueryCached(GET_ALL_AFFILIATE_PARTNERS);

  return {
    props: {
      affiliates: partnersInCategory(affiliatesData.affiliatePartners, PARTNER_CATEGORIES.thc),
    },
  };
}
