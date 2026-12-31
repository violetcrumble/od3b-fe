import Image from 'next/image';
import { buyLabel, SPONSORED_REL } from '../../../utils/buyLink';
import { usePageAmazonLink } from '../../AmazonTag/AmazonTag';
import styles from './AmazonListingCard.module.scss';

export default function AmazonListingCard(props) {
  const amazonLink = usePageAmazonLink()(props.amazonLink);
  return (
    <div className={`${styles['amazon-listing-card']} listing-card`}>
      <h3 className={`${styles['product-name']} text-brand-teal`}>{props.productName}</h3>

      {props.amazonPhotoURL && (
        <div className={`${styles['product-pic']}`}>
          <div className="imageWrapper">
            <Image alt={props.productName} border="0" fill sizes="100px" src={props.amazonPhotoURL} />
          </div>
        </div>
      )}

      <a href={amazonLink} target="_blank" rel={SPONSORED_REL}>
        {buyLabel(amazonLink)} <span className={styles['hidden-name']}>{props.productName}</span>
      </a>
    </div>
  );
}
