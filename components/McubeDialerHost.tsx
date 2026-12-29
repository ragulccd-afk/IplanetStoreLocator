'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { useCurrentUser } from '@/lib/useCurrentUser';

const MCUBE_URL = 'https://app.mcube.com/#/login';
const LOAD_TIMEOUT_MS = 20000;

export interface DialerRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const MCUBE_STATE_EVENT = 'iplanet-mcube-state';
export const MCUBE_RELOAD_EVENT = 'iplanet-mcube-reload';
const MCUBE_ACTIVE_EVENT = 'iplanet-mcube-active';

type McubeWindow = Window & { __iplanetMcubeActive?: boolean };

/** Returns true once Mcube Dialer has been opened in the current CEC Connect session. */
export function useMcubeActive(): boolean {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(Boolean((window as McubeWindow).__iplanetMcubeActive));
    const onActive = (e: Event) => {
      const val = (e as CustomEvent<{ active?: boolean }>).detail?.active;
      if (typeof val === 'boolean') setActive(val);
    };
    window.addEventListener(MCUBE_ACTIVE_EVENT, onActive);
    return () => window.removeEventListener(MCUBE_ACTIVE_EVENT, onActive);
  }, []);

  return active;
}

/**
 * Keeps the Mcube Dialer <iframe> mounted across all CEC Connect route changes
 * so navigating to Home, CRM, AI, Store Locator, etc. never reloads the iframe
 * or logs the agent out back to #/login.
 */
export function McubeDialerHost() {
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const [hasActivated, setHasActivated] = useState(false);
  const [subView, setSubView] = useState<'dialer' | 'locator' | 'billing'>('dialer');
  const [rect, setRect] = useState<DialerRect | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pathname === '/mcube-dialer') {
      setHasActivated(true);
    } else {
      setRect(null);
    }
  }, [pathname]);

  const measureSlot = useCallback(() => {
    if (pathname !== '/mcube-dialer' || subView !== 'dialer') {
      setRect(null);
      return;
    }
    const el = document.querySelector('[data-mcube-slot]');
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    }
  }, [pathname, subView]);

  // Continuously keep rect synced with [data-mcube-slot] regardless of mount order or /api/me timing.
  useLayoutEffect(() => {
    if (pathname !== '/mcube-dialer' || subView !== 'dialer') {
      setRect(null);
      return;
    }
    measureSlot();
    const raf = requestAnimationFrame(measureSlot);
    const el = document.querySelector('[data-mcube-slot]');
    const ro = el ? new ResizeObserver(measureSlot) : null;
    if (el && ro) ro.observe(el);
    window.addEventListener('resize', measureSlot);
    window.addEventListener('scroll', measureSlot, true);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', measureSlot);
      window.removeEventListener('scroll', measureSlot, true);
    };
  }, [pathname, subView, user, measureSlot]);

  // Reset only when signed out onto /login.
  useEffect(() => {
    if (pathname?.startsWith('/login')) {
      setHasActivated(false);
    }
  }, [pathname]);

  useEffect(() => {
    const onState = (e: Event) => {
      const detail = (e as CustomEvent<{ view?: 'dialer' | 'locator' | 'billing' }>).detail;
      if (detail?.view) setSubView(detail.view);
    };
    const onReload = (e: Event) => {
      const hard = (e as CustomEvent<{ hard?: boolean }>).detail?.hard;
      if (hard) {
        setReloadKey((k) => k + 1);
      } else {
        // Soft refresh: re-align the persistent Mcube slot without remounting or resetting to #/login.
        measureSlot();
      }
    };

    window.addEventListener(MCUBE_STATE_EVENT, onState);
    window.addEventListener(MCUBE_RELOAD_EVENT, onReload);
    return () => {
      window.removeEventListener(MCUBE_STATE_EVENT, onState);
      window.removeEventListener(MCUBE_RELOAD_EVENT, onReload);
    };
  }, [measureSlot]);

  useEffect(() => {
    if (!hasActivated) return;
    setLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      setLoading((stillLoading) => {
        if (stillLoading) {
          setError(
            'Mcube Dialer is taking too long to respond or could not be embedded by your browser. Please check your network connection or browser security settings and try again.'
          );
        }
        return false;
      });
    }, LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [hasActivated, reloadKey]);

  // Notify the McubeDialerPage header about loading state for the Reload spinner.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('iplanet-mcube-loading', { detail: { loading } }));
  }, [loading]);

  // Share active Mcube session state with Navbar and Home headers.
  useEffect(() => {
    (window as McubeWindow).__iplanetMcubeActive = hasActivated;
    window.dispatchEvent(new CustomEvent(MCUBE_ACTIVE_EVENT, { detail: { active: hasActivated } }));
  }, [hasActivated]);

  // Auto-reload the Mcube iframe once each evening at 9:15 PM IST if left open from earlier in the day.
  const autoReloadedDateRef = useRef<string | null>(null);
  useEffect(() => {
    if (!hasActivated) {
      autoReloadedDateRef.current = null;
      return;
    }

    const getIstNow = () => {
      const now = new Date();
      const istDate = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
      return { istDate, minutesOfDay: hour * 60 + minute };
    };

    const initial = getIstNow();
    if (initial.minutesOfDay >= 21 * 60 + 15) {
      // Opened after 9:15 PM IST — mark today handled so we don't immediately reload a fresh open.
      autoReloadedDateRef.current = initial.istDate;
    }

    const check = () => {
      const { istDate, minutesOfDay } = getIstNow();
      if (minutesOfDay >= 21 * 60 + 15 && autoReloadedDateRef.current !== istDate) {
        autoReloadedDateRef.current = istDate;
        setReloadKey((k) => k + 1);
      }
    };

    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [hasActivated]);

  if (!hasActivated) return null;

  const visible = pathname === '/mcube-dialer' && subView === 'dialer' && rect && rect.width > 0 && rect.height > 0;

  return (
    <div
      style={
        visible
          ? {
              position: 'fixed',
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
            }
          : {
              position: 'fixed',
              top: 0,
              left: '-9999px',
              width: '1000px',
              height: '650px',
            }
      }
      className={
        visible
          ? 'z-[30] flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-pal-card-dark'
          : 'pointer-events-none opacity-0 -z-10 overflow-hidden'
      }
      aria-hidden={!visible}
    >
      {loading && !error && visible && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-white/95 dark:bg-pal-card-dark/95 text-center p-6"
        >
          <Loader2 className="h-7 w-7 animate-spin text-blue-600 dark:text-blue-400" />
          <p className="text-sm font-bold text-gray-900 dark:text-white">Loading Mcube Dialer…</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Connecting to app.mcube.com</p>
        </div>
      )}

      {error ? (
        <div role="alert" className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="max-w-md space-y-1">
            <h2 className="text-base font-extrabold text-gray-950 dark:text-white">Unable to load Mcube Dialer</h2>
            <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : (
        <iframe
          key={reloadKey}
          src={MCUBE_URL}
          title="iPlanet Mcube Dialer"
          className="h-full w-full flex-1 border-0 bg-white"
          allow="clipboard-read; clipboard-write; microphone; autoplay"
          onLoad={() => {
            setLoading(false);
            setError(null);
          }}
          onError={() => {
            setLoading(false);
            setError(
              'Mcube Dialer could not be loaded inside the frame. The server or your browser may be blocking iframe embedding (X-Frame-Options / CSP).'
            );
          }}
        />
      )}
    </div>
  );
}
