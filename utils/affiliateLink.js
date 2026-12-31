// Matches affiliate destinations: Awin tracker links, Impact tracker links
// (sjv.io for Mission Farms and Tempter's, pxf.io for Sensori; Impact gives
// each brand one of several domains, so check a new partner's link against
// this list), refr.cc referral links (Mission Farms legacy),
// Amazon Associates links (amzn.to short links or amazon.com URLs carrying a
// ?tag= associate id), direct programs that use ?sld= (Crescent Canna)
// or ?ref= (Grind with Gratitude), and PoolSide, whose link is a plain path
// on drinkpoolside.com with nothing in it to match on.
export const AFFILIATE_LINK_PATTERN =
  /awin1\.com|sjv\.io|pxf\.io|refr\.cc|amzn\.to|pboost\.me|amazon\.com\S*[?&]tag=|[?&](sld|ref)=|drinkpoolside\.com|weedmaps\.com/;

// Appends tracking params to an affiliate URL without disturbing any
// params the affiliate program itself requires (e.g. ?sld= for Crescent Canna,
// ?ref= for Grind with Gratitude).
// Awin tracker URLs (awin1.com) don't pass UTMs through to the destination
// site, so those get Awin's own clickref param, which surfaces in Awin reports.
const IMPACT_HOST = /\.(sjv|pxf)\.io$/;
const REF_MAX = 50;

export function pageRefLink(href, ref) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  const param = url.hostname.endsWith('awin1.com') ? 'clickref' : IMPACT_HOST.test(url.hostname) ? 'subId1' : null;
  if (!param || !ref || url.searchParams.has(param)) return href;
  url.searchParams.set(param, ref.slice(0, REF_MAX));
  return url.toString();
}

export default function affiliateLink(baseUrl, { medium, campaign, content } = {}) {
  const url = new URL(baseUrl);
  if (url.hostname.endsWith('awin1.com')) {
    const clickref = [medium, campaign, content].filter(Boolean).join('_');
    if (clickref) url.searchParams.set('clickref', clickref);
  } else {
    if (IMPACT_HOST.test(url.hostname)) {
      const subId = [medium, campaign, content].filter(Boolean).join('_');
      if (subId) url.searchParams.set('subId1', subId.slice(0, REF_MAX));
    }
    url.searchParams.set('utm_source', 'cocktailunderground');
    if (medium) url.searchParams.set('utm_medium', medium);
    if (campaign) url.searchParams.set('utm_campaign', campaign);
    if (content) url.searchParams.set('utm_content', content);
  }
  return url.toString();
}
