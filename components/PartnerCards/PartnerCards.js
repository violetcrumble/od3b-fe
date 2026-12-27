import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import affiliateLink from '../../utils/affiliateLink';
import styles from './PartnerCards.module.scss';

function CopyCodeButton({ code }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className="button-buy-secondary"
      onClick={() => {
        navigator.clipboard
          ?.writeText(code)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          })
          .catch(() => {});
      }}
    >
      {copied ? 'Copied!' : 'Copy code'}
    </button>
  );
}

function PartnerCard({ partner, campaign, HeadingTag }) {
  return (
    <div className={styles.card}>
      <div className={styles['card-top']}>
        <div className={styles['card-text']}>
          <HeadingTag className={`text-brand-teal ${styles.name}`}>
            {partner.name}
            {partner.discountCode ? ' Discount Code' : ''}
          </HeadingTag>
          {partner.discountDetails && <p className={styles.deal}>{partner.discountDetails}</p>}
          <p>{partner.blurb}</p>
        </div>
        {partner.photoUrl && (
          <div className={styles.photo}>
            <Image src={partner.photoUrl} alt={partner.name} fill sizes="84px" />
          </div>
        )}
      </div>

      {partner.discountCode ? (
        <div className={styles['code-row']}>
          <span className={styles.code}>{partner.discountCode}</span>
          <CopyCodeButton code={partner.discountCode} />
        </div>
      ) : partner.discountDetails ? (
        <p className={styles['no-code']}>No code needed. Your discount is applied through our link.</p>
      ) : null}

      {partner.reviewUrl && (
        <Link className={styles['review-link']} href={partner.reviewUrl}>
          Read our full {partner.name} review
        </Link>
      )}

      <a
        className={`button-buy button-block ${styles['cta-link']}`}
        href={affiliateLink(partner.baseUrl, {
          medium: 'shop_partners',
          campaign,
          content: partner.name.toLowerCase().replace(/\s+/g, '_'),
        })}
        target="_blank"
        rel="sponsored noopener noreferrer"
      >
        {partner.cta}
      </a>
    </div>
  );
}

export default function PartnerCards({ partners, campaign, headingLevel = 'h3' }) {
  return (
    <div className={styles.list}>
      {partners.map((partner) => (
        <PartnerCard key={partner.name} partner={partner} campaign={campaign} HeadingTag={headingLevel} />
      ))}
    </div>
  );
}
