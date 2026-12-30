import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import trackEvent from '../../utils/analytics';
import SITE_URL from '../../utils/siteUrl';
import isThcPath from '../../utils/thcPath';
import affiliateLink from '../../utils/affiliateLink';
import THC_SHIPPING_PARTNER from '../../data/thcShippingPartner';
import styles from './ThcNoticeBar.module.scss';
import { SPONSORED_REL } from '../../utils/buyLink';

// The federal hemp THC ban takes effect Dec 11, 2026. The count is in calendar
// days on the US Eastern date, fixed here so it never needs a rebuild.
const BAN_DATE_UTC = Date.UTC(2026, 11, 11);
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const easternDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' });

const COUNTDOWN_HREF = '/thc-drinks/discounts';
const AFTER_BAN_HREF = '/blog/willies-remedy-alternatives';

// One localStorage key holds the messages that were dismissed, comma separated.
// Each message has its own name (countdown, after_ban, shipping_states), so closing one never
// hides a message the reader hasn't seen yet.
const STORAGE_KEY = 'banCountdownBarDismissed';
const REGION_KEY = 'visitorRegion';
const SHIPPING_MESSAGE = 'shipping_states';

// Whole days from today's Eastern date to Dec 11: 1 on Dec 10, 0 on Dec 11.
export function daysUntilBan(now = new Date()) {
  const [year, month, day] = easternDate.format(now).split('-').map(Number);
  return Math.round((BAN_DATE_UTC - Date.UTC(year, month - 1, day)) / MS_PER_DAY);
}

// Day count and dismissal live outside React as a tiny external store, read
// through useSyncExternalStore. The server snapshot is null, so SSR and the
// hydration pass both render nothing and there's no mismatch; the real
// snapshot (a plain string, so unchanged values compare equal) replaces it
// right after hydration.
const listeners = new Set();
// Fallback so the X still works for this page view when localStorage is unavailable.
let dismissedThisPageView = '';

let region = '';
let regionSettled = !THC_SHIPPING_PARTNER.active;
let regionRequested = false;

function validRegion(value) {
  const code = (value || '').toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : '';
}

function settleRegion(value) {
  region = validRegion(value);
  regionSettled = true;
  listeners.forEach((listener) => listener());
}

function loadRegion() {
  if (regionRequested || regionSettled) return;
  regionRequested = true;
  const preview = validRegion(new URLSearchParams(window.location.search).get('preview_state'));
  if (preview) {
    settleRegion(preview);
    return;
  }
  try {
    const stored = window.sessionStorage.getItem(REGION_KEY);
    if (stored !== null) {
      settleRegion(stored);
      return;
    }
  } catch {}
  fetch('/api/region', { signal: AbortSignal.timeout(3000) })
    .then((response) => response.json())
    .then((data) => {
      const value = validRegion(typeof data.region === 'string' ? data.region : '');
      try {
        window.sessionStorage.setItem(REGION_KEY, value);
      } catch {}
      settleRegion(value);
    })
    .catch(() => settleRegion(''));
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function dismissedMessages() {
  let stored = '';
  try {
    stored = window.localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    // Private mode or storage blocked: the bar just comes back next visit.
  }
  return [...stored.split(','), ...dismissedThisPageView.split(',')].filter(Boolean);
}

function getSnapshot() {
  const days = daysUntilBan(new Date());
  const shipsHere = THC_SHIPPING_PARTNER.active && Boolean(THC_SHIPPING_PARTNER.states[region]);
  const phase = days > 0 ? 'countdown' : shipsHere ? SHIPPING_MESSAGE : 'after_ban';
  const waiting = days <= 0 && !regionSettled;
  return `${phase}|${days}|${dismissedMessages().includes(phase) ? 'dismissed' : ''}|${region}|${waiting ? 'waiting' : ''}`;
}

function getServerSnapshot() {
  return null;
}

function dismiss(message) {
  const messages = [...new Set([...dismissedMessages(), message])].join(',');
  try {
    window.localStorage.setItem(STORAGE_KEY, messages);
  } catch {
    // See above.
  }
  dismissedThisPageView = messages;
  listeners.forEach((listener) => listener());
}

export default function ThcNoticeBar({ thcPage = false }) {
  const { asPath } = useRouter();
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const onThcPage = thcPage || isThcPath(asPath);

  useEffect(() => {
    if (onThcPage) loadRegion();
  }, [onThcPage]);

  if (snapshot === null || !onThcPage) return null;

  const [phase, daysText, dismissedFlag, regionCode, waiting] = snapshot.split('|');
  if (dismissedFlag || waiting) return null;

  const days = Number(daysText);
  const href = phase === 'countdown' ? COUNTDOWN_HREF : AFTER_BAN_HREF;

  function handleLinkClick(event) {
    // Same event and field names as utils/trackAffiliateClicks.js, so the GTM
    // trigger already forwards it. Filter on affiliate_placement to break it out.
    trackEvent('affiliate_click', {
      affiliate_url: `${SITE_URL}${href}`,
      affiliate_domain: new URL(SITE_URL).hostname,
      affiliate_placement: 'ban_countdown_bar',
      affiliate_campaign: phase,
      affiliate_partner: '',
      affiliate_clickref: '',
      link_text: event.currentTarget.innerText.trim().slice(0, 100),
      page_path: window.location.pathname,
    });
  }

  return (
    <div className={styles['notice-bar']} role="region" aria-label="THC drinks notice">
      <p>
        {phase === SHIPPING_MESSAGE ? (
          <>
            <span className={styles.detail}>The federal hemp THC ban took effect Dec 11. </span>
            <strong>
              {THC_SHIPPING_PARTNER.name} was shipping within {THC_SHIPPING_PARTNER.states[regionCode]} again the last
              time we checked.
            </strong>{' '}
            <a
              href={affiliateLink(THC_SHIPPING_PARTNER.url, {
                medium: 'ban_countdown_bar',
                campaign: `${SHIPPING_MESSAGE}_${regionCode.toLowerCase()}`,
                content: 'tempters',
              })}
              target="_blank"
              rel={SPONSORED_REL}
            >
              Shop the THC seltzers &rarr;
            </a>{' '}
            (affiliate link)
          </>
        ) : phase === 'countdown' ? (
          <>
            <strong>
              {days} {days === 1 ? 'day' : 'days'} left for THC drinks.
            </strong>{' '}
            <span className={styles.detail}>The federal hemp ban takes effect Dec 11. </span>
            <Link href={href} onClick={handleLinkClick}>
              Stock up with our partner codes &rarr;
            </Link>
          </>
        ) : (
          <>
            <strong>The federal hemp THC ban took effect Dec 11.</strong>{' '}
            <Link href={href} onClick={handleLinkClick}>
              Here&rsquo;s what&rsquo;s still legal &rarr;
            </Link>
          </>
        )}
      </p>
      <button type="button" className={styles.dismiss} onClick={() => dismiss(phase)} aria-label="Dismiss this notice">
        &times;
      </button>
    </div>
  );
}
