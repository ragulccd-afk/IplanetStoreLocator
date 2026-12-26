'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, NotebookPen, PhoneCall, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { LocatorWorkspace } from '@/components/LocatorWorkspace';
import { BillingNotesWorkspace } from '@/components/BillingNotesWorkspace';
import { MCUBE_RELOAD_EVENT, MCUBE_STATE_EVENT } from '@/components/McubeDialerHost';

type CallQuality = 'High' | 'Medium' | 'Low' | 'Offline';

interface NetworkInfoLike extends EventTarget {
  downlink?: number;
  rtt?: number;
}

interface NetStatus {
  downlinkMbps: number | null;
  rttMs: number | null;
  quality: CallQuality;
}

/**
 * Classify connection quality specifically for VoIP/WebRTC voice calling:
 * High: >= 5 Mbps and <= 150 ms RTT; Medium: >= 1.5 Mbps and <= 350 ms RTT; Low: below that.
 */
function classifyForCalling(online: boolean, downlinkMbps: number | null, rttMs: number | null): CallQuality {
  if (!online) return 'Offline';
  if (rttMs !== null && rttMs > 350) return 'Low';
  if (downlinkMbps !== null && downlinkMbps < 1.5) return 'Low';
  if ((downlinkMbps === null || downlinkMbps >= 5) && (rttMs === null || rttMs <= 150)) return 'High';
  return 'Medium';
}

const QUALITY_CLS: Record<CallQuality, string> = {
  High: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  Medium: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  Low: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60',
  Offline: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60',
};

function useCallNetworkStatus(): NetStatus {
  const [status, setStatus] = useState<NetStatus>({ downlinkMbps: null, rttMs: null, quality: 'High' });

  useEffect(() => {
    let cancelled = false;
    const conn = (navigator as Navigator & { connection?: NetworkInfoLike }).connection;

    const measure = async () => {
      const online = navigator.onLine;
      if (!online) {
        if (!cancelled) setStatus({ downlinkMbps: 0, rttMs: null, quality: 'Offline' });
        return;
      }

      const downlink = typeof conn?.downlink === 'number' ? Math.round(conn.downlink * 10) / 10 : null;
      let rtt = typeof conn?.rtt === 'number' && conn.rtt > 0 ? Math.round(conn.rtt) : null;

      // Measure live round-trip time to the app server for accurate calling latency feedback.
      try {
        const t0 = performance.now();
        await fetch('/api/me', { method: 'HEAD', cache: 'no-store' });
        const measured = Math.round(performance.now() - t0);
        if (measured > 0) rtt = measured;
      } catch {
        if (!navigator.onLine) {
          if (!cancelled) setStatus({ downlinkMbps: 0, rttMs: null, quality: 'Offline' });
          return;
        }
      }

      if (!cancelled) {
        setStatus({ downlinkMbps: downlink, rttMs: rtt, quality: classifyForCalling(true, downlink, rtt) });
      }
    };

    void measure();
    const timer = setInterval(() => void measure(), 15000);
    const onNetChange = () => void measure();
    window.addEventListener('online', onNetChange);
    window.addEventListener('offline', onNetChange);
    conn?.addEventListener?.('change', onNetChange);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener('online', onNetChange);
      window.removeEventListener('offline', onNetChange);
      conn?.removeEventListener?.('change', onNetChange);
    };
  }, []);

  return status;
}
export default function McubeDialerPage() {
  const router = useRouter();
  const net = useCallNetworkStatus();
  const [view, setView] = useState<'dialer' | 'locator' | 'billing'>('dialer');
  const [locatorOpened, setLocatorOpened] = useState(false);
  const [billingOpened, setBillingOpened] = useState(false);
  const [loading, setLoading] = useState(false);
  const dialerSlotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onLoading = (e: Event) => {
      const val = (e as CustomEvent<{ loading?: boolean }>).detail?.loading;
      if (typeof val === 'boolean') setLoading(val);
    };
    window.addEventListener('iplanet-mcube-loading', onLoading);
    return () => window.removeEventListener('iplanet-mcube-loading', onLoading);
  }, []);

  useLayoutEffect(() => {
    window.dispatchEvent(new CustomEvent(MCUBE_STATE_EVENT, { detail: { view } }));
  }, [view]);

  const handleBack = () => {
    if (view !== 'dialer') {
      setView('dialer');
      return;
    }
    if (window.history.length > 1) router.back();
    else router.push('/');
  };

  const openLocator = () => {
    setLocatorOpened(true);
    setView('locator');
  };

  const openBilling = () => {
    setBillingOpened(true);
    setView('billing');
  };

  return (
    <div className="min-h-screen flex flex-col bg-pal-page dark:bg-pal-page-dark text-pal-ink dark:text-pal-page transition-colors duration-200">
      <Navbar />

      <main className="relative z-[1] flex-1 flex flex-col w-full px-3 sm:px-6 lg:px-8 2xl:px-12 py-3 sm:py-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/8 dark:border-white/10 bg-white/85 dark:bg-pal-card-dark/85 px-4 py-2.5 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              aria-label={view !== 'dialer' ? 'Back to Mcube Dialer' : 'Back to previous page'}
              title={view !== 'dialer' ? 'Back to Mcube Dialer' : 'Back to previous page'}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-100 dark:bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-zinc-700 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{view !== 'dialer' ? 'Back to Dialer' : 'Back'}</span>
            </button>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                view === 'locator'
                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                  : view === 'billing'
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {view === 'locator' ? (
                <MapPin className="h-4 w-4" />
              ) : view === 'billing' ? (
                <NotebookPen className="h-4 w-4" />
              ) : (
                <PhoneCall className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight text-gray-950 dark:text-white truncate">
                  {view === 'locator' ? 'Store Locator' : view === 'billing' ? 'Billing Notes' : 'Mcube Dialer'}
                </h1>
                <span
                  title="Network speed and latency evaluated for voice calling"
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-[11px] font-semibold text-gray-700 dark:border-zinc-700 dark:bg-zinc-800/90 dark:text-gray-200"
                >
                  {net.quality === 'Offline' ? (
                    <WifiOff className="h-3 w-3 text-red-500" />
                  ) : (
                    <Wifi className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span>
                    {net.quality === 'Offline'
                      ? 'No network'
                      : [
                          net.downlinkMbps !== null ? `${net.downlinkMbps} Mbps` : null,
                          net.rttMs !== null ? `${net.rttMs} ms` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Checking…'}
                  </span>
                  <span className={`rounded-full border px-1.5 py-0 text-[10px] font-extrabold uppercase tracking-wide ${QUALITY_CLS[net.quality]}`}>
                    {net.quality}
                  </span>
                </span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {view !== 'dialer'
                  ? 'Your Mcube Dialer call & login stay active in the background'
                  : 'app.mcube.com · Sign in with your Mcube credentials'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {view !== 'dialer' && (
              <button
                type="button"
                onClick={() => setView('dialer')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Back to Dialer
              </button>
            )}
            {view !== 'locator' && (
              <button
                type="button"
                onClick={openLocator}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition"
              >
                <MapPin className="h-3.5 w-3.5" />
                Store Locator
              </button>
            )}
            {view !== 'billing' && (
              <button
                type="button"
                onClick={openBilling}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm transition"
              >
                <NotebookPen className="h-3.5 w-3.5" />
                Billing Notes
              </button>
            )}
            {view === 'dialer' && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent(MCUBE_RELOAD_EVENT))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-zinc-700 transition"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Reload
              </button>
            )}
          </div>
        </div>

        <div
          className={`relative flex-1 flex flex-col min-h-[calc(100vh-10.5rem)] rounded-2xl border border-black/10 dark:border-white/10 shadow-md ${
            view !== 'dialer'
              ? 'bg-gradient-to-br from-[#dce6f4] via-[#e9eff8] to-[#dbe5f2] dark:bg-none dark:bg-pal-page-dark'
              : 'overflow-hidden bg-white dark:bg-pal-card-dark'
          }`}
        >
          {/* Target slot where the persistent McubeDialerHost iframe renders when active */}
          <div ref={dialerSlotRef} data-mcube-slot className={view === 'dialer' ? 'flex-1 min-h-[calc(100vh-10.5rem)]' : 'hidden'} />

          {/* Store Locator panel (rendered natively so X-Frame-Options: DENY never blocks it, and kept alive) */}
          {locatorOpened && (
            <div className={view === 'locator' ? 'flex-1 flex flex-col' : 'hidden'}>
              <LocatorWorkspace compact />
            </div>
          )}

          {/* Billing Notes panel (rendered natively and kept alive while switching back & forth) */}
          {billingOpened && (
            <div className={view === 'billing' ? 'flex-1 flex flex-col' : 'hidden'}>
              <BillingNotesWorkspace embedded />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
