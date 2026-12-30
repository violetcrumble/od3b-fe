import Link from 'next/link';
import { PartnerCard } from '../PartnerCards/PartnerCards';
import styles from './ThcAffiliateCTAs.module.scss';

const SHOWN_ON_PHONES = 2;

export default function ThcAffiliateCTAs({ affiliates, campaign }) {
  if (!affiliates?.length) return null;

  return (
    <div className={styles['thc-ctas']}>
      {affiliates.map((affiliate) => (
        <PartnerCard key={affiliate.name} partner={affiliate} campaign={campaign} medium="blog_sidebar_cta" compact />
      ))}
      {affiliates.length > SHOWN_ON_PHONES && (
        <p className={styles['see-all']}>
          <Link href="/home-bar-supplies#partners">See all {affiliates.length} partners</Link>
        </p>
      )}
    </div>
  );
}
