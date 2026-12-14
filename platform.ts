export function isIOSDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent.toLowerCase();
  return (
    /iphone|ipad|ipod/.test(ua) ||
    (ua.includes('macintosh') && navigator.maxTouchPoints > 1)
  );
}

export function getAppLogoSrc(): string {
  return isIOSDevice() ? '/pwa-192x192.svg' : '/pwa-natal-192x192.svg';
}
