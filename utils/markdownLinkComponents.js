import { AFFILIATE_LINK_PATTERN } from './affiliateLink';
import { guideAmazonLink } from './amazonTag';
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

export const guideLinkComponents = {
  ...markdownLinkComponents,
  a: (props) => markdownLinkComponents.a({ ...props, href: guideAmazonLink(props.href) }),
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
