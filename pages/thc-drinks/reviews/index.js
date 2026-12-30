import Seo from '../../../components/Seo/Seo';
import Link from 'next/link';
import ContentWrapper from '../../../components/ContentWrapper';
import ListingCard from '../../../components/Cards/ListingCard/ListingCard';
import NewsletterSignup from '../../../components/NewsletterSignup/NewsletterSignup';
import { GET_ALL_REVIEWS } from '../../../graphql/queries';
import { strapiQueryCached } from '../../../utils/strapiQuery';
import { REVIEW_SECTIONS, reviewHref, reviewsInSection } from '../../../utils/reviewSections';
import styles from '../../../styles/pages/THC.module.scss';
import Breadcrumb from '../../../components/Breadcrumb/Breadcrumb';

export async function getStaticProps() {
  const data = await strapiQueryCached(GET_ALL_REVIEWS);

  return {
    props: {
      reviews: reviewsInSection(data.reviews, REVIEW_SECTIONS.thc),
    },
  };
}

export default function THCReviews({ reviews }) {
  return (
    <ContentWrapper>
      <Seo
        title="Cocktail Underground - THC Drinks - Reviews"
        description="Honest reviews of THC drinks and seltzers: flavor, dose, price, and lab-test checks for Willie's Remedy, Crescent 9, Artet, and more."
        path="/thc-drinks/reviews"
      />
      <div className={`${styles['thc-page']} constrained-content`}>
        <Breadcrumb
          items={[{ name: 'Home', url: '/' }, { name: 'THC Drinks', url: '/thc-drinks' }, { name: 'Reviews' }]}
        />

        <h1 className="text-brand-purple">THC Reviews</h1>

        <p>
          Honest reviews of hemp-derived THC drinks and seltzers, including flavor notes, dose, and price comparisons.
        </p>

        <h2 className="sr-only">Reviews</h2>

        <div className="listings-3-col">
          {reviews.map((review) => (
            <Link className="listing-card" key={review.reviewUrlSlug} href={reviewHref(review)}>
              <ListingCard
                title={review.title}
                authorName={review.review_authors[0]?.AuthorName}
                date={review.reviewDate}
                imageUrl={review.listingCardImage?.url}
                imageCaption={review.listingCardImage?.caption}
                snippet={review.previewSnippet}
                rating={review.rating}
              />
            </Link>
          ))}
          <div className="listing-card">
            <NewsletterSignup />
          </div>
        </div>
      </div>
    </ContentWrapper>
  );
}
