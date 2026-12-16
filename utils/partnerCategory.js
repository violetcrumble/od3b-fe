// Affiliate partners belong to a Partner Category in Strapi. Each category has
// a handle: a short fixed label the code matches on. It is not part of any URL.
// The categories are managed in Strapi; the handles below are the ones the
// site's pages ask for. A partner with no category counts as a drinks partner,
// so it never lands on a THC page by accident.
export const PARTNER_CATEGORIES = {
  thc: 'thc',
  gear: 'gear',
  drinks: 'drinks',
};

// A blog post's sidebar shows the drink partners unless the post's topic in
// Strapi is THC Drinks, which gets the THC partners.
// Glossary pages (/glossary/...) always show the drink partners.
const THC_BLOG_TOPIC = 'thc_drinks';

export function partnersInCategory(partners, handle) {
  return (partners || []).filter((partner) => (partner.category?.handle || PARTNER_CATEGORIES.drinks) === handle);
}

export function partnersOrDrinks(partners, handle) {
  const inCategory = partnersInCategory(partners, handle);
  return inCategory.length ? inCategory : partnersInCategory(partners, PARTNER_CATEGORIES.drinks);
}

export function drinkingNowPartners(partners) {
  return [
    ...partnersInCategory(partners, PARTNER_CATEGORIES.thc),
    ...partnersInCategory(partners, PARTNER_CATEGORIES.drinks),
  ];
}

const ALCOHOL_FREE_BLOG_SLUGS = ['kava-drinks'];

export function blogSidebarPartners(partners, blogPost) {
  if (blogPost.topic === THC_BLOG_TOPIC) return partnersOrDrinks(partners, PARTNER_CATEGORIES.thc);
  const drinks = partnersInCategory(partners, PARTNER_CATEGORIES.drinks);
  if (ALCOHOL_FREE_BLOG_SLUGS.includes(blogPost.urlSlug)) return drinks;
  return [...partnersInCategory(partners, PARTNER_CATEGORIES.gear), ...drinks];
}

export function blogPartnerCategory(blogPost) {
  return blogPost.topic === THC_BLOG_TOPIC ? PARTNER_CATEGORIES.thc : PARTNER_CATEGORIES.drinks;
}
