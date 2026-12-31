const SITE_TAG = /([?&]tag=)onedrinkthree-20(?=[&#]|$)/;
const AMAZON_PAGE = /^https?:\/\/(www\.)?amazon\.com\//;

export const GUIDE_TAG = 'cocktailundergrounddotcom-blog-20';

export const PAGE_TAGS = {
  '/blog/best-cocktail-smoker-kits': 'cusite-smokerkits-20',
  '/reviews/skull-cocktail-smoker-kit-review': 'cusite-skullreview-20',
  '/home-bar-supplies': 'cusite-shop-20',
  '/blog/clear-ice-makers': 'cusite-clearice-20',
  '/blog/mint-julep-cups': 'cusite-julepcups-20',
  '/blog/types-of-bar-glasses': 'cusite-barglasses-20',
  '/reviews/ecozy-mistalo-nugget-ice-maker-review': 'cusite-ecozy-20',
};

export const pageAmazonTag = (path) => PAGE_TAGS[path];

export const retagAmazonLink = (url, tag) =>
  tag && AMAZON_PAGE.test(url || '') ? url.replace(SITE_TAG, `$1${tag}`) : url;

export const guideAmazonLink = (url) => retagAmazonLink(url, GUIDE_TAG);
