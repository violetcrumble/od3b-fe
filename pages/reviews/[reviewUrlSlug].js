import { GET_ALL_REVIEW_SLUGS, GET_ALL_REVIEWS, GET_ARTICLES_PAGE_POSTS, GET_REVIEW } from '../../graphql/queries';
import { strapiQuery, strapiQueryCached } from '../../utils/strapiQuery';
import { keepGoingForReview } from '../../utils/keepGoing';
import { bodyImageSizes } from '../../utils/bodyImages';
import ReviewPage from '../../components/Review/ReviewPage/ReviewPage';
import { REVIEW_SECTIONS, reviewsInSection } from '../../utils/reviewSections';

// Bar gear and non-THC drink reviews. THC drink reviews build under
// /thc-drinks/reviews instead.
export default function Review({ review, imageSizes, keepGoing }) {
  return <ReviewPage review={review} section={REVIEW_SECTIONS.general} imageSizes={imageSizes} keepGoing={keepGoing} />;
}

export async function getStaticPaths() {
  const data = await strapiQuery(GET_ALL_REVIEW_SLUGS);

  const paths = reviewsInSection(data.reviews, REVIEW_SECTIONS.general).map((review) => {
    return { params: { reviewUrlSlug: review.reviewUrlSlug } };
  });

  return {
    paths,
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const data = await strapiQuery(GET_REVIEW, { reviewUrlSlug: params.reviewUrlSlug });

  return {
    props: {
      review: data.reviews[0],
      imageSizes: await bodyImageSizes(data.reviews[0].reviewBody),
      keepGoing: keepGoingForReview(
        data.reviews[0],
        REVIEW_SECTIONS.general,
        (await strapiQueryCached(GET_ALL_REVIEWS)).reviews,
        (await strapiQueryCached(GET_ARTICLES_PAGE_POSTS)).blogPosts,
      ),
    },
  };
}
