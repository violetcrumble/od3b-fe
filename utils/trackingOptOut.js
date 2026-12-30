import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'cu_notrack';

function isAutomatedBrowser() {
  return navigator.webdriver === true || /HeadlessChrome/i.test(navigator.userAgent);
}

function readDeviceOptOut() {
  try {
    const choice = new URLSearchParams(window.location.search).get('notrack');
    if (choice === '1') window.localStorage.setItem(STORAGE_KEY, '1');
    if (choice === '0') window.localStorage.removeItem(STORAGE_KEY);
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function subscribe() {
  return () => {};
}

function getStatus() {
  if (readDeviceOptOut()) return 'device-off';
  if (isAutomatedBrowser()) return 'automation';
  return 'allowed';
}

function getServerStatus() {
  return 'pending';
}

export default function useTrackingStatus() {
  const status = useSyncExternalStore(subscribe, getStatus, getServerStatus);
  return { allowed: status === 'allowed', deviceOptOut: status === 'device-off' };
}
