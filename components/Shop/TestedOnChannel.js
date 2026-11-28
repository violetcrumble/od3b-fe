import Image from 'next/image';
import Link from 'next/link';
import { reviewHref } from '../../utils/reviewSections';
import Band from './Band';
import styles from './Shop.module.scss';

// The "Tested on the Channel" band on the Shop page: the newest gear and
// drinks reviews, so it fills itself in as reviews are published. variant is
// the band color (see Band.js).
export default function TestedOnChannel({ reviews, variant = 'night' }) {
  if (!reviews?.length) return null;

  return (
    <Band variant={variant}>
      <div className={styles.tested}>
        <h2>Tested on the Channel</h2>
        <p>Full reviews of gear I&apos;ve used in my videos.</p>

        <div className={styles['tested-cards']}>
          {reviews.map((review) => (
            <Link key={review.reviewUrlSlug} href={reviewHref(review)} className={styles['tested-card']}>
              <span className={styles['tested-photo']}>
                {review.listingCardImage?.url && (
                  <Image
                    alt=""
                    fill
                    sizes="(max-width: 599px) 90vw, (max-width: 899px) 45vw, 30vw"
                    src={review.listingCardImage.url}
                  />
                )}
              </span>
              <span className={styles['tested-title']}>{review.title}</span>
              <span className={styles['tested-cta']}>Read my review</span>
            </Link>
          ))}
        </div>

        <p className={styles['tested-more']}>
          Shopping for a smoker? See my <Link href="/blog/best-cocktail-smoker-kits">cocktail smoker kit roundup</Link>,
          or browse <Link href="/reviews">all reviews</Link>.
        </p>
      </div>
    </Band>
  );
}
