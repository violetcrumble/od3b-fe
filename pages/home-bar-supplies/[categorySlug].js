import Seo from '../../components/Seo/Seo';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import ContentWrapper from '../../components/ContentWrapper';
import AmazonListingCard from '../../components/Cards/AmazonListingCard/AmazonListingCard';
import ProductCategoryPills from '../../components/ProductCategoryPills/ProductCategoryPills';
import { GET_AMAZON_PRODUCTS } from '../../graphql/queries';
import { strapiQueryCached } from '../../utils/strapiQuery';
import PRODUCT_CATEGORIES from '../../utils/productCategories';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import markdownLinkComponents from '../../utils/markdownLinkComponents';

export async function getStaticPaths() {
  return {
    paths: PRODUCT_CATEGORIES.map((category) => ({ params: { categorySlug: category.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const category = PRODUCT_CATEGORIES.find((c) => c.slug === params.categorySlug);
  const data = await strapiQueryCached(GET_AMAZON_PRODUCTS);

  return {
    props: {
      category,
      products: data.products.filter((product) => category.dbValues.includes(product.ProductCategory)),
    },
  };
}

export default function ProductCategory({ category, products }) {
  return (
    <ContentWrapper>
      <Seo
        title={`Cocktail Underground - Shop - ${category.name}`}
        description={category.metaDescription}
        path={`/home-bar-supplies/${category.slug}`}
      />

      <div className="constrained-content">
        <Breadcrumb
          items={[{ name: 'Home', url: '/' }, { name: 'Shop', url: '/home-bar-supplies' }, { name: category.name }]}
        />

        <h1 className="text-brand-purple">{category.name}</h1>
        <p>{category.intro}</p>
        <p className="affiliate-note">These are affiliate links. I may earn a commission if you buy through them.</p>

        <ProductCategoryPills activeCategory={category.slug} />

        <h2 className="sr-only">Products</h2>

        <div className="listings-4-col">
          {products.map((product) => (
            <AmazonListingCard
              key={product.documentId}
              productName={product.ProductName}
              amazonLink={product.AmazonLink}
              amazonPhotoURL={product.AmazonPhotoURL}
            />
          ))}
          <div className="listing-card"></div>
          <div className="listing-card"></div>
        </div>

        {category.guide && (
          <section className="category-guide">
            <h2>{category.guideHeading}</h2>
            <Markdown components={markdownLinkComponents} remarkPlugins={[remarkGfm]}>
              {category.guide}
            </Markdown>
          </section>
        )}
      </div>
    </ContentWrapper>
  );
}
