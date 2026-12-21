import { useState, useEffect } from 'react';

export function useNetworkStatus(onReconnect?: () => void) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      onReconnect?.();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    // navigator.onLine can say "offline" while the network works (VPNs, some
    // Macs). Ask the server before showing the offline banner. The query string
    // keeps the service worker's cached copy out of the way.
    let cancelled = false;
    if (typeof navigator !== 'undefined' && !navigator.onLine && typeof fetch === 'function') {
      fetch(`${import.meta.env.BASE_URL}robots.txt?online=${Date.now()}`, { cache: 'no-store' })
        .then((res) => {
          if (!cancelled && res.ok) setIsOnline(true);
        })
        .catch(() => undefined);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onReconnect]);

  return { isOnline };
}
