const SITE_TAG = /([?&]tag=)onedrinkthree-20(?=[&#]|$)/;
const AMAZON_PAGE = /^https?:\/\/(www\.)?amazon\.com\//;

export const GUIDE_TAG = 'cocktailundergrounddotcom-blog-20';

export const PAGE_TAGS = {};

export const pageAmazonTag = (path) => PAGE_TAGS[path];

export const retagAmazonLink = (url, tag) =>
  tag && AMAZON_PAGE.test(url || '') ? url.replace(SITE_TAG, `$1${tag}`) : url;

export const guideAmazonLink = (url) => retagAmazonLink(url, GUIDE_TAG);
