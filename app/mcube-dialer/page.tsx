'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, CheckCircle2, ClipboardList, Loader2, MapPin, PhoneCall, RefreshCw, Wifi, WifiOff, X } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { LocatorWorkspace } from '@/components/LocatorWorkspace';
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
    const timer = setInterval(() => void measure(), 5000);
    const onNetChange = () => void measure();
    window.addEventListener('online', onNetChange);
    window.addEventListener('offline', onNetChange);
    window.addEventListener('iplanet-mcube-net-refresh', onNetChange);
    conn?.addEventListener?.('change', onNetChange);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener('online', onNetChange);
      window.removeEventListener('offline', onNetChange);
      window.removeEventListener('iplanet-mcube-net-refresh', onNetChange);
      conn?.removeEventListener?.('change', onNetChange);
    };
  }, []);

  return status;
}
export default function McubeDialerPage() {
  const router = useRouter();
  const net = useCallNetworkStatus();
  const [view, setView] = useState<'dialer' | 'locator'>('dialer');
  const [locatorOpened, setLocatorOpened] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lowNetDismissed, setLowNetDismissed] = useState(false);
  const [disOpen, setDisOpen] = useState(false);
  const [cxName, setCxName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [altMobileNumber, setAltMobileNumber] = useState('');
  const [storeCode, setStoreCode] = useState('');
  const [modelName, setModelName] = useState('');
  const [requirement, setRequirement] = useState('');
  const [issueType, setIssueType] = useState<'DISPOSITION' | 'NETWORK_ISSUE' | 'OTHER_NUMBER_BILLING'>('DISPOSITION');
  const [disSaving, setDisSaving] = useState(false);
  const [disMsg, setDisMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const dialerSlotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (net.quality === 'High' || net.quality === 'Medium') {
      setLowNetDismissed(false);
    }
  }, [net.quality]);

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

  const handleSaveDisposition = async (e: React.FormEvent) => {
    e.preventDefault();
    setDisMsg(null);
    setDisSaving(true);
    const networkInfo = [
      net.downlinkMbps !== null ? `${net.downlinkMbps} Mbps` : null,
      net.rttMs !== null ? `${net.rttMs} ms` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    try {
      const res = await fetch('/api/dispositions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cxName,
          mobileNumber,
          altMobileNumber,
          storeCode,
          model: modelName,
          requirement,
          issueType,
          networkQuality: net.quality,
          networkInfo: networkInfo || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDisMsg({ ok: false, text: data.error || 'Could not save disposition.' });
      } else {
        setCxName('');
        setMobileNumber('');
        setAltMobileNumber('');
        setStoreCode('');
        setModelName('');
        setRequirement('');
        setDisMsg({ ok: true, text: 'Saved! View or download anytime from Home.' });
      }
    } catch {
      setDisMsg({ ok: false, text: 'Network error while saving.' });
    } finally {
      setDisSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-pal-page dark:bg-pal-page-dark text-pal-ink dark:text-pal-page transition-colors duration-200">
      <Navbar />

      <main className="relative z-[1] flex-1 flex flex-col w-full px-3 sm:px-6 lg:px-8 2xl:px-12 py-3 sm:py-4">
        <div className="mb-2.5 flex items-center justify-between gap-2 overflow-x-auto rounded-2xl border border-black/8 dark:border-white/10 bg-white/85 dark:bg-pal-card-dark/85 px-4 py-2.5 shadow-sm backdrop-blur-md">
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
                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {view === 'locator' ? (
                <MapPin className="h-4 w-4" />
              ) : (
                <PhoneCall className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <h1 className="text-sm font-extrabold tracking-tight text-gray-950 dark:text-white truncate">
                  {view === 'locator' ? 'Store Locator' : 'Mcube Dialer'}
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
                {(net.quality === 'Low' || net.quality === 'Offline') && !lowNetDismissed && (
                  <span
                    role="status"
                    title={
                      net.quality === 'Offline'
                        ? 'No internet — reconnect Wi-Fi/LAN or switch to hotspot.'
                        : 'Low call network — switch to LAN/hotspot, move closer to Wi-Fi, or close heavy tabs.'
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 shadow-sm dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-300"
                  >
                    <AlertTriangle className="h-3 w-3 shrink-0" />
                    <span>{net.quality === 'Offline' ? 'Check network' : 'Switch Wi-Fi / LAN'}</span>
                    <button
                      type="button"
                      onClick={() => setLowNetDismissed(true)}
                      aria-label="Dismiss network warning"
                      className="ml-0.5 rounded-full p-0.5 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {view !== 'dialer'
                  ? 'Your Mcube Dialer call & login stay active in the background'
                  : 'app.mcube.com · Sign in with your Mcube credentials'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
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
            <button
              type="button"
              onClick={() => {
                setDisOpen((v) => !v);
                setDisMsg(null);
              }}
              aria-expanded={disOpen}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold shadow-sm transition ${
                disOpen
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-500 text-white hover:bg-amber-600'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              DIS
            </button>
            {view === 'dialer' && (
              <button
                type="button"
                title="Refresh CEC Connect page & network status (keeps Mcube logged in)"
                onClick={() => {
                  setRefreshing(true);
                  window.dispatchEvent(new CustomEvent(MCUBE_RELOAD_EVENT));
                  window.dispatchEvent(new Event('iplanet-mcube-net-refresh'));
                  router.refresh();
                  setTimeout(() => setRefreshing(false), 700);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-zinc-700 transition"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading || refreshing ? 'animate-spin text-blue-600' : ''}`} />
                {refreshing ? 'Refreshed' : 'Reload'}
              </button>
            )}
          </div>
        </div>

        <div
          className={`relative flex-1 flex min-h-[calc(100vh-10.5rem)] rounded-2xl border border-black/10 dark:border-white/10 shadow-md overflow-hidden ${
            view !== 'dialer'
              ? 'bg-gradient-to-br from-[#dce6f4] via-[#e9eff8] to-[#dbe5f2] dark:bg-none dark:bg-pal-page-dark'
              : 'bg-white dark:bg-pal-card-dark'
          }`}
        >
          {/* Target slot where the persistent McubeDialerHost iframe renders when active */}
          <div ref={dialerSlotRef} data-mcube-slot className={view === 'dialer' ? 'flex-1 min-w-0 min-h-[calc(100vh-10.5rem)]' : 'hidden'} />

          {/* Store Locator panel (rendered natively so X-Frame-Options: DENY never blocks it, and kept alive) */}
          {locatorOpened && (
            <div className={view === 'locator' ? 'flex-1 min-w-0 flex flex-col' : 'hidden'}>
              <LocatorWorkspace compact />
            </div>
          )}

          {/* Docked Disposition & Network Issue panel (sits beside the Mcube iframe so it never goes behind it or loses focus) */}
          {disOpen && (
            <aside
              aria-label="Disposition and network issue"
              className="w-[310px] sm:w-[345px] shrink-0 border-l border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-zinc-800 bg-amber-50/90 dark:bg-zinc-800/80 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <h2 className="text-xs font-extrabold tracking-tight text-gray-950 dark:text-white">
                    Disposition and Network Issue
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDisOpen(false)}
                  aria-label="Close Disposition box"
                  className="rounded-lg p-1 text-gray-500 hover:bg-gray-200/70 dark:text-gray-400 dark:hover:bg-zinc-700 transition"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <form onSubmit={handleSaveDisposition} className="space-y-3 p-4 overflow-y-auto flex-1">
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIssueType('DISPOSITION')}
                    className={`rounded-lg border px-1.5 py-1.5 text-[10px] font-bold leading-tight transition ${
                      issueType === 'DISPOSITION'
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Disposition
                  </button>
                  <button
                    type="button"
                    onClick={() => setIssueType('NETWORK_ISSUE')}
                    className={`rounded-lg border px-1.5 py-1.5 text-[10px] font-bold leading-tight transition ${
                      issueType === 'NETWORK_ISSUE'
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Network Issue
                  </button>
                  <button
                    type="button"
                    onClick={() => setIssueType('OTHER_NUMBER_BILLING')}
                    className={`rounded-lg border px-1.5 py-1.5 text-[10px] font-bold leading-tight transition ${
                      issueType === 'OTHER_NUMBER_BILLING'
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Other Number Billing
                  </button>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                    CX Name
                  </label>
                  <input
                    type="text"
                    required
                    value={cxName}
                    onChange={(e) => setCxName(e.target.value)}
                    placeholder="Type cx name"
                    className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="Mobile number"
                      className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                      Store Code
                    </label>
                    <input
                      type="text"
                      value={storeCode}
                      onChange={(e) => setStoreCode(e.target.value)}
                      placeholder="e.g. KOK 1"
                      className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                    Alternative Mobile Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={altMobileNumber}
                    onChange={(e) => setAltMobileNumber(e.target.value)}
                    placeholder="Alternative mobile number"
                    className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                    Model
                  </label>
                  <input
                    type="text"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    placeholder="e.g. iPhone 16 Pro, MacBook Air"
                    className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                    Requirement / Network Issue
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={requirement}
                    onChange={(e) => setRequirement(e.target.value)}
                    placeholder="Enter requirement or network issue details…"
                    className="w-full resize-none rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400">
                  <span>Network captured:</span>
                  <span className="font-bold">
                    {net.quality}
                    {net.downlinkMbps !== null || net.rttMs !== null
                      ? ` (${[net.downlinkMbps !== null ? `${net.downlinkMbps} Mbps` : null, net.rttMs !== null ? `${net.rttMs} ms` : null].filter(Boolean).join(' · ')})`
                      : ''}
                  </span>
                </div>

                {disMsg && (
                  <div
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold ${
                      disMsg.ok
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                    }`}
                  >
                    {disMsg.ok && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                    <span>{disMsg.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={disSaving}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-60 transition"
                >
                  {disSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {disSaving ? 'Saving…' : 'Save Record'}
                </button>
              </form>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
