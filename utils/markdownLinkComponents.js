import { AFFILIATE_LINK_PATTERN } from './affiliateLink';
import { useGuideAmazonLink } from '../components/AmazonTag/AmazonTag';
import { SPONSORED_REL } from './buyLink';
import { bodyImageProps } from './bodyImages';

const OUTSIDE_LINK_PATTERN =
  /^https?:\/\/(?!([a-z0-9-]+\.)*(cocktailunderground|onedrinkthreebars)\.com(?=[\/:?#]|$))/i;

const markdownLinkComponents = {
  a: ({ node, ...props }) =>
    AFFILIATE_LINK_PATTERN.test(props.href || '') ? (
      <a {...props} className="affiliate-link" target="_blank" rel={SPONSORED_REL} />
    ) : OUTSIDE_LINK_PATTERN.test(props.href || '') ? (
      <a {...props} className="new-tab-link" target="_blank" rel="noopener noreferrer" />
    ) : (
      <a {...props} />
    ),
  // Markdown bodies never hold a page's first image (heroes and cards use next/image), so these can all lazy-load.
  img: ({ node, ...props }) => <img {...props} alt={props.alt || ''} loading="lazy" decoding="async" />,
};

function GuideLink(props) {
  const amazonLink = useGuideAmazonLink();
  return markdownLinkComponents.a({ ...props, href: amazonLink(props.href) });
}

export const guideLinkComponents = {
  ...markdownLinkComponents,
  a: GuideLink,
};

export function guideComponentsWithImageSizes(imageSizes) {
  return {
    ...guideLinkComponents,
    img: ({ node, ...props }) => (
      <img
        {...props}
        {...bodyImageProps(props.src, imageSizes)}
        alt={props.alt || ''}
        loading="lazy"
        decoding="async"
      />
    ),
  };
}

export default markdownLinkComponents;
