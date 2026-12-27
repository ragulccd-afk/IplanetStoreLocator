'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Download, Loader2, RefreshCw, Search, Wifi } from 'lucide-react';
import { useCurrentUser } from '@/lib/useCurrentUser';

export interface DispositionItem {
  id: string;
  createdAt: string;
  cxName: string;
  mobileNumber: string;
  altMobileNumber?: string | null;
  storeCode: string | null;
  model?: string | null;
  requirement: string;
  issueType: 'DISPOSITION' | 'NETWORK_ISSUE' | 'OTHER_NUMBER_BILLING' | string;
  networkQuality: string | null;
  networkInfo: string | null;
  agentName: string;
}

/**
 * Reusable table + search + type filter + Excel download for recorded Mcube Dialer
 * dispositions and network issues. Used inside Billing Notes and /dispositions.
 */
export function DispositionsPanel() {
  const { user } = useCurrentUser();
  const [items, setItems] = useState<DispositionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'DISPOSITION' | 'NETWORK_ISSUE' | 'OTHER_NUMBER_BILLING'>('ALL');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set('q', q.trim());
      if (typeFilter !== 'ALL') sp.set('type', typeFilter);
      const res = await fetch(`/api/dispositions?${sp.toString()}`, { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Could not load disposition records.');
        setItems([]);
      } else {
        setItems(Array.isArray(data.items) ? data.items : []);
      }
    } catch {
      setError('Could not load disposition records.');
    } finally {
      setLoading(false);
    }
  }, [q, typeFilter]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 180);
    return () => clearTimeout(t);
  }, [load]);

  const exportUrl = (() => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set('q', q.trim());
    if (typeFilter !== 'ALL') sp.set('type', typeFilter);
    return `/api/dispositions/export?${sp.toString()}`;
  })();

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-gray-200/80 bg-white p-5 dark:border-white/10 dark:bg-pal-card-dark">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
            <ClipboardList className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Disposition & Network Issues</h2>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              {user?.role === 'ADMIN'
                ? 'All recorded call dispositions and network issues across agents from Mcube Dialer.'
                : 'Your recorded call dispositions and network issues from Mcube Dialer.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-100 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-blue-50 hover:text-blue-600 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition"
          >
            <Download className="h-3.5 w-3.5" />
            Download Excel
          </a>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search CX name, mobile, store code…"
            className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-8 pr-3 py-2 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'DISPOSITION', label: 'Disposition' },
              { id: 'NETWORK_ISSUE', label: 'Network Issue' },
              { id: 'OTHER_NUMBER_BILLING', label: 'Other Number Billing' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === t.id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-white/95 dark:bg-pal-card-dark shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs font-semibold text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            Loading records…
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-xs text-gray-500 dark:text-gray-400">
            No disposition or network issue records found yet. Click <strong>DIS</strong> inside Mcube Dialer to log one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-200 dark:border-zinc-800 bg-gray-50/80 dark:bg-zinc-900/60 text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3 font-bold">Date & Time</th>
                  {user?.role === 'ADMIN' && <th className="px-4 py-3 font-bold">Agent</th>}
                  <th className="px-4 py-3 font-bold">Type</th>
                  <th className="px-4 py-3 font-bold">CX Name</th>
                  <th className="px-4 py-3 font-bold">Mobile</th>
                  <th className="px-4 py-3 font-bold">Alt Mobile</th>
                  <th className="px-4 py-3 font-bold">Store Code</th>
                  <th className="px-4 py-3 font-bold">Model</th>
                  <th className="px-4 py-3 font-bold">Requirement / Issue</th>
                  <th className="px-4 py-3 font-bold">Network</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 dark:hover:bg-zinc-900/40">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                      {new Date(item.createdAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    {user?.role === 'ADMIN' && (
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        {item.agentName}
                      </td>
                    )}
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.issueType === 'NETWORK_ISSUE'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : item.issueType === 'OTHER_NUMBER_BILLING'
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        }`}
                      >
                        {item.issueType === 'NETWORK_ISSUE'
                          ? 'Network Issue'
                          : item.issueType === 'OTHER_NUMBER_BILLING'
                          ? 'Other Number Billing'
                          : 'Disposition'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      {item.cxName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-gray-700 dark:text-gray-200">
                      {item.mobileNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-gray-600 dark:text-gray-300">
                      {item.altMobileNumber || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                      {item.storeCode || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-700 dark:text-gray-200">
                      {item.model || '—'}
                    </td>
                    <td className="max-w-md px-4 py-3 text-gray-700 dark:text-gray-200 whitespace-pre-wrap">
                      {item.requirement}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                      {item.networkQuality ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 dark:border-zinc-700 px-2 py-0.5 text-[10px] font-semibold">
                          <Wifi className="h-3 w-3 text-emerald-600" />
                          {item.networkQuality}
                          {item.networkInfo ? ` · ${item.networkInfo}` : ''}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
