import { AFFILIATE_LINK_PATTERN } from './affiliateLink';
import { useGuideAmazonLink } from '../components/AmazonTag/AmazonTag';
import { SPONSORED_REL } from './buyLink';
import { bodyImageProps } from './bodyImages';
import usePageRefLink from './usePageRefLink';

const OUTSIDE_LINK_PATTERN =
  /^https?:\/\/(?!([a-z0-9-]+\.)*(cocktailunderground|onedrinkthreebars)\.com(?=[\/:?#]|$))/i;

function BodyLink({ node, ...props }) {
  const pageRef = usePageRefLink();
  if (AFFILIATE_LINK_PATTERN.test(props.href || ''))
    return <a {...props} href={pageRef(props.href)} className="affiliate-link" target="_blank" rel={SPONSORED_REL} />;
  if (OUTSIDE_LINK_PATTERN.test(props.href || ''))
    return <a {...props} className="new-tab-link" target="_blank" rel="noopener noreferrer" />;
  return <a {...props} />;
}

const markdownLinkComponents = {
  a: BodyLink,
  // Markdown bodies never hold a page's first image (heroes and cards use next/image), so these can all lazy-load.
  img: ({ node, ...props }) => <img {...props} alt={props.alt || ''} loading="lazy" decoding="async" />,
};

function GuideLink(props) {
  const amazonLink = useGuideAmazonLink();
  return <BodyLink {...props} href={amazonLink(props.href)} />;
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
