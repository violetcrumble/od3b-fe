import { PartnerCard } from '../PartnerCards/PartnerCards';
import styles from './ThcAffiliateCTAs.module.scss';

export default function ThcAffiliateCTAs({ affiliates, campaign }) {
  if (!affiliates?.length) return null;

  return (
    <div className={styles['thc-ctas']}>
      {affiliates.map((affiliate) => (
        <PartnerCard key={affiliate.name} partner={affiliate} campaign={campaign} medium="blog_sidebar_cta" compact />
      ))}
    </div>
  );
}
