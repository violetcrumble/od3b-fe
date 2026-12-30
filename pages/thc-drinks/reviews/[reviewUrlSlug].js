import {
  GET_ALL_REVIEW_SLUGS,
  GET_ALL_REVIEWS,
  GET_ARTICLES_PAGE_POSTS,
  GET_REVIEW,
  GET_ALL_AFFILIATE_PARTNERS,
} from '../../../graphql/queries';
import { keepGoingForReview } from '../../../utils/keepGoing';
import { bodyImageSizes } from '../../../utils/bodyImages';
import { strapiQuery, strapiQueryCached } from '../../../utils/strapiQuery';
import ReviewPage from '../../../components/Review/ReviewPage/ReviewPage';
import { REVIEW_SECTIONS, reviewsInSection } from '../../../utils/reviewSections';
import { PARTNER_CATEGORIES, drinkingNowPartners, partnersOrDrinks } from '../../../utils/partnerCategory';

// THC drink reviews. Non-THC reviews build under /reviews instead.
export default function Review({ review, affiliates, boxPartners, imageSizes, keepGoing }) {
  return (
    <ReviewPage
      review={review}
      section={REVIEW_SECTIONS.thc}
      affiliates={affiliates}
      boxPartners={boxPartners}
      imageSizes={imageSizes}
      keepGoing={keepGoing}
    />
  );
}

export async function getStaticPaths() {
  const data = await strapiQuery(GET_ALL_REVIEW_SLUGS);

  const paths = reviewsInSection(data.reviews, REVIEW_SECTIONS.thc).map((review) => {
    return { params: { reviewUrlSlug: review.reviewUrlSlug } };
  });

  return {
    paths,
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const [data, affiliatesData] = await Promise.all([
    strapiQuery(GET_REVIEW, { reviewUrlSlug: params.reviewUrlSlug }),
    strapiQueryCached(GET_ALL_AFFILIATE_PARTNERS),
  ]);

  const attrs = data.reviews[0];
  const affiliates = partnersOrDrinks(affiliatesData.affiliatePartners, PARTNER_CATEGORIES.thc);

  return {
    props: {
      review: attrs,
      affiliates,
      boxPartners: drinkingNowPartners(affiliatesData.affiliatePartners),
      imageSizes: await bodyImageSizes(attrs.reviewBody),
      keepGoing: keepGoingForReview(
        attrs,
        REVIEW_SECTIONS.thc,
        (await strapiQueryCached(GET_ALL_REVIEWS)).reviews,
        (await strapiQueryCached(GET_ARTICLES_PAGE_POSTS)).blogPosts,
      ),
    },
  };
}
