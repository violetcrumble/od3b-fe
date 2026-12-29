const SITE_TAG = /([?&]tag=)onedrinkthree-20(?=[&#]|$)/;
const AMAZON_PAGE = /^https?:\/\/(www\.)?amazon\.com\//;

export const GUIDE_TAG = 'cocktailundergrounddotcom-blog-20';

export const guideAmazonLink = (url) => (AMAZON_PAGE.test(url || '') ? url.replace(SITE_TAG, `$1${GUIDE_TAG}`) : url);
