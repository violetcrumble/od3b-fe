import { montserrat } from '../utils/fonts';
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google';
import { useRouter } from 'next/router';
import useAffiliateClickTracking from '../utils/trackAffiliateClicks';
import useScrollDepthTracking from '../utils/trackScrollDepth';
import useTrackingStatus from '../utils/trackingOptOut';
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary';
import SignInDialog from '../components/Account/SignInDialog/SignInDialog';
import { accountsEnabled } from '../utils/accountStore';
import '../styles/globals.scss';
import '../styles/print.scss';

// The GTM container only forwards dataLayer events; page views come from this direct GA4 tag. Do not remove it.
const gtmId = process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER;
const gtmEnabled = gtmId?.startsWith('GTM-');

function urlHasSignInTokens(pathname) {
  if (pathname === '/account/callback') return true;
  return typeof window !== 'undefined' && /(^|[#&])(access_token|refresh_token)=/.test(window.location.hash);
}

function MyApp({ Component, pageProps }) {
  const { pathname, asPath } = useRouter();
  const pageKey = asPath.split(/[?#]/)[0];
  useAffiliateClickTracking();
  useScrollDepthTracking();

  // Once sign-in finishes the callback page moves on to a normal page, this
  // turns false and the tags load there with a clean address. Events pushed in
  // the meantime (login, sign_up) wait in the dataLayer and go out then.
  const tracking = useTrackingStatus();
  const holdAnalytics = urlHasSignInTokens(pathname) || !tracking.allowed;
  const hideFromClarity = pathname.startsWith('/account') || pathname.startsWith('/bar');

  return (
    <>
      <div className={montserrat.className} data-clarity-mask={hideFromClarity ? 'true' : undefined}>
        <ErrorBoundary key={pageKey}>
          <Component key={pageKey} {...pageProps} />
        </ErrorBoundary>
        {accountsEnabled && <SignInDialog />}
        {!holdAnalytics && <GoogleAnalytics gaId="G-DG1D4YR0Y6" />}
        {!holdAnalytics && gtmEnabled && <GoogleTagManager gtmId={gtmId} />}
      </div>
    </>
  );
}

export default MyApp;
