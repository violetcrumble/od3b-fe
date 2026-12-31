import { AFFILIATE_LINK_PATTERN } from './affiliateLink';

const AMAZON_LINK = /^https?:\/\/(www\.)?(amazon\.com|amzn\.to|pboost\.me)\//;

export const isAmazonLink = (url) => AMAZON_LINK.test(url || '');

export const buyLabel = (url) => (isAmazonLink(url) ? 'Check price on Amazon' : 'Check price');

export const SPONSORED_REL = 'sponsored noopener noreferrer';

export const buyRel = (url) =>
  isAmazonLink(url) || AFFILIATE_LINK_PATTERN.test(url || '') ? SPONSORED_REL : 'noopener noreferrer';
