import { createContext, useContext } from 'react';
import { GUIDE_TAG, pageAmazonTag, retagAmazonLink } from '../../utils/amazonTag';

const AmazonTagContext = createContext({ guideTag: GUIDE_TAG, pageTag: undefined });

export function AmazonTagProvider({ path, children }) {
  const pageTag = pageAmazonTag(path);
  return (
    <AmazonTagContext.Provider value={{ guideTag: pageTag || GUIDE_TAG, pageTag }}>
      {children}
    </AmazonTagContext.Provider>
  );
}

export function useGuideAmazonLink() {
  const { guideTag } = useContext(AmazonTagContext);
  return (url) => retagAmazonLink(url, guideTag);
}

export function usePageAmazonLink() {
  const { pageTag } = useContext(AmazonTagContext);
  return (url) => retagAmazonLink(url, pageTag);
}
