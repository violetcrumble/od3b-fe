import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../../components/ContentWrapper';
import AmazonListingCard from '../../components/Cards/AmazonListingCard/AmazonListingCard';
import StartHere from '../../components/StartHere/StartHere';
import CategoryCards from '../../components/Shop/CategoryCards';
import TestedOnChannel from '../../components/Shop/TestedOnChannel';
import {
  GET_ALL_REVIEWS,
  GET_AMAZON_PRODUCTS,
  GET_FEATURED_PRODUCTS,
  GET_NEWEST_PRODUCTS,
  GET_AFFILIATE_DISCOUNTS,
} from '../../graphql/queries';
import { strapiQueryCached } from '../../utils/strapiQuery';
import { REVIEW_SECTIONS, reviewsInSection } from '../../utils/reviewSections';
import PRODUCT_CATEGORIES from '../../utils/productCategories';
import SITE_URL from '../../utils/siteUrl';
import getBreadcrumbJsonLd from '../../utils/breadcrumbJsonLd';
import PartnerCards from '../../components/PartnerCards/PartnerCards';
import { PARTNER_CATEGORIES, partnersInCategory } from '../../utils/partnerCategory';
import styles from '../../components/Shop/Shop.module.scss';

// The same picks as an Amazon idea list, for people who'd rather shop them in one place.
const ESSENTIALS_LIST_URL = 'https://www.amazon.com/shop/onedrinkthree/list/2K4NI2OS65O49?tag=onedrinkthree-20';

const PAGE_URL = `${SITE_URL}/home-bar-supplies`;
const PAGE_TITLE = 'Home Bar Supplies and Cocktail Gear I Use | Cocktail Underground';
const PAGE_DESCRIPTION =
  "Shop the home bar supplies I use in my videos: a starter kit of essential bar tools, plus glassware, ice molds, bitters, syrups and gear I've reviewed.";

// The page has no visible breadcrumb, but search engines still get its trail.
const BREADCRUMB_JSON_LD = getBreadcrumbJsonLd([{ name: 'Home', url: '/' }, { name: 'Shop' }]);

// The Start Here picks as an ordered list, for search engines.
function getStartHereJsonLd(products) {
  return {
    __html: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Home bar essentials: the tools to buy first',
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.ProductName,
        url: product.AmazonLink,
      })),
    }),
  };
}

const NEWEST_COUNT = 4;
const REVIEW_COUNT = 3;

export async function getStaticProps() {
  const [data, featured, newest, reviewData, partnerData] = await Promise.all([
    strapiQueryCached(GET_AMAZON_PRODUCTS),
    strapiQueryCached(GET_FEATURED_PRODUCTS),
    strapiQueryCached(GET_NEWEST_PRODUCTS),
    strapiQueryCached(GET_ALL_REVIEWS),
    strapiQueryCached(GET_AFFILIATE_DISCOUNTS),
  ]);

  // One card per category, with an item count and a product photo to stand in
  // until the categories have photos of their own.
  const categories = PRODUCT_CATEGORIES.map((category) => {
    const items = data.products.filter((product) => category.dbValues.includes(product.ProductCategory));
    return {
      slug: category.slug,
      name: category.name,
      count: items.length,
      photo: items.find((product) => product.AmazonPhotoURL)?.AmazonPhotoURL || null,
    };
  });

  // Newest gear and drinks reviews first. THC reviews stay in their own section.
  const reviews = reviewsInSection(reviewData.reviews, REVIEW_SECTIONS.general)
    .sort((a, b) => (b.reviewDate || '').localeCompare(a.reviewDate || ''))
    .slice(0, REVIEW_COUNT);

  return {
    props: {
      categories,
      totalCount: data.products.length,
      featuredProducts: featured.products,
      newestProducts: newest.products.slice(0, NEWEST_COUNT),
      reviews,
      partnerGroups: [
        {
          heading: 'Bar Gear',
          campaign: 'gear',
          partners: partnersInCategory(partnerData.affiliatePartners, PARTNER_CATEGORIES.gear),
        },
        {
          heading: 'Alcohol-Free Drinks',
          campaign: 'drinks',
          partners: partnersInCategory(partnerData.affiliatePartners, PARTNER_CATEGORIES.drinks),
        },
      ].filter((group) => group.partners.length > 0),
    },
  };
}

export default function Shop({ categories, totalCount, featuredProducts, newestProducts, reviews, partnerGroups }) {
  return (
    <ContentWrapper>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={PAGE_URL} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:site_name" content="Cocktail Underground" />
        <script type="application/ld+json" dangerouslySetInnerHTML={BREADCRUMB_JSON_LD} key="breadcrumb-jsonld" />
        {featuredProducts.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={getStartHereJsonLd(featuredProducts)}
            key="start-here-jsonld"
          />
        )}
      </Head>

      <div className="constrained-content">
        <div className={styles.hero}>
          <h1 className="text-brand-purple">Shop</h1>
        </div>
      </div>

      {/* The bands sit outside the page column so they run edge to edge.
          variant is the color: orange, purple, seafoam, white, pale-purple,
          pale-seafoam or night. */}
      <StartHere products={featuredProducts} listUrl={ESSENTIALS_LIST_URL} variant="night" />

      {partnerGroups.length > 0 && (
        <div className="constrained-content">
          <section id="partners" className={styles.partners}>
            <h2 className="text-brand-purple">Shop My Partners</h2>
            <p>
              Brands I work with directly. Where one has a code for you, it&apos;s on the card. These are affiliate
              links, so I may earn a commission if you buy through one, at no extra cost to you.
            </p>
            {partnerGroups.map((group) => (
              <div key={group.campaign} className={styles['partner-group']}>
                <h3 className="text-brand-purple">{group.heading}</h3>
                <PartnerCards partners={group.partners} campaign={group.campaign} headingLevel="h4" />
              </div>
            ))}
          </section>
        </div>
      )}

      <div className="constrained-content">
        <section className={styles.categories}>
          <h2 className="text-brand-purple">Shop by Category</h2>
          <CategoryCards categories={categories} totalCount={totalCount} />
        </section>
      </div>

      <TestedOnChannel reviews={reviews} variant="night" />

      <div className="constrained-content">
        <section className={styles['just-added']}>
          <h2 className="text-brand-purple">Just Added</h2>

          <div className={`grid-2-4 ${styles['just-added-grid']}`}>
            {newestProducts.map((product) => (
              <AmazonListingCard
                key={product.documentId}
                productName={product.ProductName}
                productCategory={product.ProductCategory}
                amazonLink={product.AmazonLink}
                amazonASIN={product.AmazonASIN}
                amazonPhotoURL={product.AmazonPhotoURL}
              />
            ))}
          </div>

          <p className={styles['see-all']}>
            <Link className="button-primary" href="/home-bar-supplies/all">
              See all {totalCount} supplies
            </Link>
          </p>
        </section>
      </div>
    </ContentWrapper>
  );
}
