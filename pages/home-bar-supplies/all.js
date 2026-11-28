import Head from 'next/head';
import ContentWrapper from '../../components/ContentWrapper';
import AmazonListingCard from '../../components/Cards/AmazonListingCard/AmazonListingCard';
import ProductCategoryPills from '../../components/ProductCategoryPills/ProductCategoryPills';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import { GET_AMAZON_PRODUCTS } from '../../graphql/queries';
import { strapiQueryCached } from '../../utils/strapiQuery';
import SITE_URL from '../../utils/siteUrl';

// Every product in one grid. This was the whole /home-bar-supplies page
// before that page became the Shop landing page.
export async function getStaticProps() {
  const data = await strapiQueryCached(GET_AMAZON_PRODUCTS);

  return {
    props: {
      products: data.products,
    },
  };
}

export default function AllSupplies({ products }) {
  return (
    <ContentWrapper>
      <Head>
        <title>Cocktail Underground - Shop - All Supplies</title>
        <meta
          name="description"
          content="Every home bar product I link to in one place: bar tools, glassware, ice molds, bitters, syrups, garnishes, mixers, appliances and cocktail books."
        />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/home-bar-supplies/all`} />
      </Head>

      <div className="constrained-content">
        <Breadcrumb
          items={[{ name: 'Home', url: '/' }, { name: 'Shop', url: '/home-bar-supplies' }, { name: 'All Supplies' }]}
        />

        <h1 className="text-brand-purple">All Supplies</h1>
        <p className="affiliate-note">These are affiliate links. I may earn a commission if you buy through them.</p>

        <ProductCategoryPills activeCategory="all" />

        <h2 className="sr-only">Products</h2>

        <div className="listings-4-col">
          {products.map((product) => (
            <AmazonListingCard
              key={product.documentId}
              productName={product.ProductName}
              productCategory={product.ProductCategory}
              amazonLink={product.AmazonLink}
              amazonASIN={product.AmazonASIN}
              amazonPhotoURL={product.AmazonPhotoURL}
            />
          ))}
          <div className="listing-card"></div>
          <div className="listing-card"></div>
        </div>
      </div>
    </ContentWrapper>
  );
}
