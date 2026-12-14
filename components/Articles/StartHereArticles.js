import Image from 'next/image';
import Link from 'next/link';
import Band from '../Shop/Band';
import styles from './Articles.module.scss';

// The "Start Here" band on the Articles page: the posts that have a
// FeaturedOrder number in Strapi, lowest first, as photo cards. variant is
// the band color (see Shop/Band.js).
export default function StartHereArticles({ posts, variant = 'night' }) {
  if (!posts?.length) return null;

  return (
    <Band id="start-here" variant={variant}>
      <h2>Start Here</h2>
      <p>New around here? These are the ones I&apos;d read first.</p>

      <ul className={`grid-2-4 ${styles.picks}`}>
        {posts.map((post, index) => (
          <li key={post.urlSlug}>
            <Link href={`/blog/${post.urlSlug}`} className={styles.pick}>
              <span className={styles['pick-photo']}>
                {post.ListingCardImage?.url && (
                  <Image
                    alt=""
                    fill
                    sizes="(max-width: 899px) 45vw, 22vw"
                    src={post.ListingCardImage.url}
                    priority={index < 2}
                  />
                )}
              </span>
              <span className={styles['pick-title']}>{post.Title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Band>
  );
}
