import Markdown from 'react-markdown';
import { guideLinkComponents } from '../../../utils/markdownLinkComponents';
import { guideAmazonLink } from '../../../utils/amazonTag';
import { buyLabel, buyRel } from '../../../utils/buyLink';
import styles from './ReviewVerdictBox.module.scss';

export default function ReviewVerdictBox({ verdict, buyUrl, productName }) {
  return (
    <div className={styles['verdict-box']}>
      <h2 className={`text-brand-purple ${styles['verdict-heading']}`}>Quick Verdict</h2>
      <Markdown components={guideLinkComponents}>{verdict}</Markdown>
      {buyUrl && (
        <a
          className={`button-buy ${styles['verdict-buy']}`}
          href={guideAmazonLink(buyUrl)}
          target="_blank"
          rel={buyRel(buyUrl)}
          data-affiliate-placement="review_verdict"
        >
          {buyLabel(buyUrl)} <span className={styles['hidden-name']}>{productName}</span>
        </a>
      )}
    </div>
  );
}
