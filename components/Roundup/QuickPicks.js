import { buyLabel, buyRel } from '../../utils/buyLink';
import { pickAnchor } from '../../utils/roundup';
import { useGuideAmazonLink } from '../AmazonTag/AmazonTag';
import usePageRefLink from '../../utils/usePageRefLink';
import styles from './Roundup.module.scss';

// The summary box for a roundup post: one row per pick, each jumping down to its card.
export default function QuickPicks({ picks }) {
  const guideAmazonLink = useGuideAmazonLink();
  const pageRef = usePageRefLink('pick');
  return (
    <nav className={styles['quick-picks']} aria-labelledby="quick-picks-title">
      <p id="quick-picks-title" className={styles['quick-picks-title']}>
        Quick picks
      </p>
      <ul>
        {picks.map((pick, i) => (
          <li key={pickAnchor(i + 1)}>
            <a href={`#${pickAnchor(i + 1)}`}>{pick.name}</a>
            {(pick.label || pick.priceNote) && (
              <span className={styles['quick-picks-note']}>
                : {[pick.label, pick.priceNote].filter(Boolean).join(', ')}
              </span>
            )}
            {pick.link && (
              <a
                className={`button-buy button-compact ${styles['quick-picks-buy']}`}
                href={pageRef(guideAmazonLink(pick.link))}
                target="_blank"
                rel={buyRel(pick.link)}
                data-affiliate-placement="quick_picks"
              >
                {buyLabel(pick.link)} <span className={styles['hidden-name']}>{pick.name}</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
