import Image from 'next/image';
import Band from '../Shop/Band';
import styles from './StartHere.module.scss';
import { SPONSORED_REL } from '../../utils/buyLink';
import { usePageAmazonLink } from '../AmazonTag/AmazonTag';

// The "Start Here" band on the Shop page: the products that have a
// FeaturedOrder number in Strapi as photo tiles, plus a link to the same picks
// as an Amazon idea list. On desktop the heading and button sit on the left
// and the tiles on the right. variant is the band color (see Shop/Band.js).
export default function StartHere({ products, listUrl, variant = 'white' }) {
  const pageAmazonLink = usePageAmazonLink();

  if (!products?.length) return null;

  return (
    <Band id="start-here" variant={variant}>
      <div className={styles['start-here']}>
        <div className={styles.intro}>
          <h2>Start Here</h2>
          <p>New to making cocktails at home? These are the tools I&apos;d buy first.</p>
        </div>

        <ul className={`grid-2-4 from-tablet ${styles.picks}`}>
          {products.map((product) => (
            <li key={product.documentId}>
              <a href={pageAmazonLink(product.AmazonLink)} target="_blank" rel={SPONSORED_REL}>
                {product.AmazonPhotoURL && (
                  <span className={styles.thumb}>
                    <Image alt="" fill sizes="96px" src={product.AmazonPhotoURL} />
                  </span>
                )}
                <span className={styles.name}>
                  {/* Hidden so the link text matches the product cards: "Check price on Amazon <name>" in GA4 and for screen readers. */}
                  <span className={styles['hidden-label']}>Check price on Amazon </span>
                  {product.ProductName}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          {listUrl && (
            <p className={styles['list-link']}>
              <a className="button-buy" href={listUrl} target="_blank" rel={SPONSORED_REL}>
                See the list on Amazon
                {/* Arrow-out-of-a-box icon: the usual sign that a link leaves the site. */}
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
                  <path
                    d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </p>
          )}

          {/* The Shop page's affiliate disclosure lives here, beside the first affiliate links on the page. */}
          <p className={styles.disclosure}>
            The product links on this page are affiliate links. I may earn a commission if you buy through them.
          </p>
        </div>
      </div>
    </Band>
  );
}
