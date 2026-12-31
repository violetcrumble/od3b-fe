import Link from 'next/link';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { guideLinkComponents } from '../../utils/markdownLinkComponents';
import { useGuideAmazonLink } from '../AmazonTag/AmazonTag';
import cloudinaryOptimize from '../../utils/cloudinaryOptimize';
import { buyLabel, buyRel } from '../../utils/buyLink';
import { reviewHref } from '../../utils/reviewSections';
import { pickAnchor } from '../../utils/roundup';
import usePageRefLink from '../../utils/usePageRefLink';
import styles from './Roundup.module.scss';

export default function PickCard({ number, pick }) {
  const guideAmazonLink = useGuideAmazonLink();
  const pageRef = usePageRefLink('pick');
  const photoSrc = cloudinaryOptimize(pick.photo?.url, 500) || pick.photoUrl;

  return (
    <section id={pickAnchor(number)} className={`${styles['pick-card']} ${photoSrc ? '' : styles['no-photo']}`}>
      {photoSrc && (
        <div className={styles['pick-photo']}>
          <img
            src={photoSrc}
            alt={pick.photoAlt || pick.photo?.alternativeText || pick.name}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <div className={styles['pick-body']}>
        {pick.label && <p className={styles['pick-label']}>{pick.label}</p>}
        <h2>{pick.name}</h2>
        {pick.priceNote && <p className={styles['pick-price']}>{pick.priceNote}</p>}
        {pick.writeUp && (
          <Markdown components={guideLinkComponents} remarkPlugins={[remarkGfm]}>
            {pick.writeUp}
          </Markdown>
        )}
        <div className={styles['pick-buttons']}>
          <a
            className={`button-buy ${styles['pick-buy']}`}
            href={pageRef(guideAmazonLink(pick.link))}
            target="_blank"
            rel={buyRel(pick.link)}
            data-affiliate-placement="pick_card"
          >
            {buyLabel(pick.link)} <span className={styles['hidden-name']}>{pick.name}</span>
          </a>
          {pick.review?.reviewUrlSlug && (
            <Link className={`button-buy-secondary ${styles['pick-review']}`} href={reviewHref(pick.review)}>
              Read my review
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
