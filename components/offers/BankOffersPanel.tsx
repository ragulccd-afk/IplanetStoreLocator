'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, CreditCard } from 'lucide-react';
import { useOffers } from '@/components/offers/OffersContext';
import { formatUpdated, OfferLoadError, OfferLoading, OfferMessage, OfferShell, useOfferTheme } from '@/components/offers/OfferShell';
import { deviceLabel } from '@/components/offers/DeviceSearch';
import { formatDay } from '@/lib/offers/dates';
import { formatDeviceMrp, getDeviceMrpNumber } from '@/lib/offers/mrpLookup';
import { BANK_GROUPS, BankGroup, bankFilterCounts, formatInr, groupBankOffers, uniqueTerms } from '@/lib/offers/present';

const chip = (active: boolean, disabled: boolean, xmas: boolean) =>
  `rounded-full border px-3 py-1 text-xs font-semibold transition ${
    active
      ? xmas ? 'border-[#16664c] bg-[#16664c] text-white' : 'border-blue-600 bg-blue-600 text-white'
      : disabled
      ? 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-600'
      : 'border-gray-200 bg-white text-gray-600 hover:border-blue-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-gray-300'
  }`;

export function BankOffersPanel() {
  const { device, load, reload } = useOffers();
  const [tab, setTab] = useState<'bank' | 'loan'>('bank');
  const [filter, setFilter] = useState<BankGroup | 'All'>('All');
  const [pickedStoreId, setPickedStoreId] = useState<string>('none');
  const [pickedBankKey, setPickedBankKey] = useState<string>('none');
  const [pickedTituKey, setPickedTituKey] = useState<string>('none');
  const data = load.status === 'ready' ? load.data : null;
  const xmas = useOfferTheme() === 'Christmas';

  // A filter picked for one device must not silently hide everything for the next.
  useEffect(() => {
    setFilter('All');
    setTab('bank');
    setPickedStoreId('none');
    setPickedBankKey('none');
    setPickedTituKey('none');
  }, [device?.sku]);

  const counts = useMemo(() => (data ? bankFilterCounts(data.bank) : null), [data]);
  const allSections = useMemo(() => (data ? groupBankOffers(data.bank, tab === 'bank' ? filter : 'All') : []), [data, filter, tab]);
  const bankSections = useMemo(
    () => allSections.filter((s) => s.key === 'cashback' || s.key === 'tradein'),
    [allSections]
  );
  const loanSections = useMemo(
    () => allSections.filter((s) => s.key === 'loan' || s.key === 'instalment'),
    [allSections]
  );
  const sections = tab === 'bank' ? bankSections : loanSections;
  const terms = data ? uniqueTerms(data.bank) : [];

  const mrpValue = device ? getDeviceMrpNumber(device.name) : null;
  const storeOptions = useMemo(() => {
    if (!data || !mrpValue) return [];
    return data.store
      .map((s) => {
        let amt = 0;
        if (s.discountType === 'Amount (₹)' && s.discountValue) amt = Math.round(s.discountValue);
        else if (s.discountType === 'Percent' && s.discountValue) amt = Math.round((mrpValue * s.discountValue) / 100);
        if (amt <= 0) return null;
        const t = (s.tradeIn ?? '').toLowerCase();
        const label =
          t.includes('with cashify') || (t.includes('with exchange') && !t.includes('without'))
            ? 'With Exchange'
            : t.includes('without') || t.includes('unconditional')
            ? 'Without Exchange'
            : s.offerType;
        return { id: s.offerId, label, amt };
      })
      .filter((x): x is { id: string; label: string; amt: number } => x !== null);
  }, [data, mrpValue]);

  const cashbackOptions = useMemo(() => {
    const sec = bankSections.find((s) => s.key === 'cashback');
    if (!sec) return [];
    return sec.items
      .filter((it) => it.amount !== null && it.amount > 0)
      .map((it) => {
        const low = it.label.toLowerCase();
        const shortLabel =
          low.includes('non-emi') || low.includes('full-payment') || low.includes('full swipe')
            ? 'Full Swipe'
            : low.includes('emi')
            ? 'Card EMI'
            : it.label;
        return { key: it.key, label: shortLabel, amt: it.amount as number };
      });
  }, [bankSections]);

  const tituOptions = useMemo(() => {
    const sec = bankSections.find((s) => s.key === 'tradein');
    if (!sec) return [];
    return sec.items
      .filter((it) => it.amount !== null && it.amount > 0)
      .map((it) => ({ key: it.key, label: it.details ? it.details.split('(')[0].trim() : formatInr(it.amount as number), amt: it.amount as number }));
  }, [bankSections]);

  const pickedStore = storeOptions.find((o) => o.id === pickedStoreId) ?? null;
  const pickedBank = cashbackOptions.find((o) => o.key === pickedBankKey) ?? null;
  const pickedTitu = tituOptions.find((o) => o.key === pickedTituKey) ?? null;
  const effectivePrice =
    mrpValue !== null
      ? Math.max(0, mrpValue - (pickedStore?.amt ?? 0) - (pickedBank?.amt ?? 0) - (pickedTitu?.amt ?? 0))
      : null;

  const renderEffectivePriceBox = () => {
    if (tab !== 'bank' || mrpValue === null) return null;
    if (storeOptions.length === 0 && cashbackOptions.length === 0 && tituOptions.length === 0) return null;
    return (
      <div className="rounded-2xl border-2 border-indigo-200/90 bg-gradient-to-br from-indigo-50/80 via-white to-emerald-50/60 p-3.5 shadow-sm dark:border-indigo-800/60 dark:from-indigo-950/35 dark:via-zinc-900 dark:to-emerald-950/25 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-indigo-100 dark:border-zinc-800 pb-2">
          <div className="flex items-center gap-1.5">
            <Calculator className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-gray-950 dark:text-white">
              Effective Price Calculator
            </span>
          </div>
          <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400">
            MRP {formatInr(mrpValue)}
          </span>
        </div>

        {storeOptions.length > 0 && (
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              1. Store Discount
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPickedStoreId('none')}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  pickedStoreId === 'none'
                    ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                    : 'border-gray-200 bg-white text-gray-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-gray-300'
                }`}
              >
                None (₹0)
              </button>
              {storeOptions.map((o) => {
                const active = pickedStoreId === o.id;
                const isWith = o.label.toLowerCase().includes('with exchange');
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setPickedStoreId(o.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? isWith
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-blue-600 bg-blue-600 text-white'
                        : isWith
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800/50 dark:bg-blue-950/30 dark:text-blue-300'
                    }`}
                  >
                    {o.label} (−{formatInr(o.amt)})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {cashbackOptions.length > 0 && (
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              2. Bank Cashback
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPickedBankKey('none')}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  pickedBankKey === 'none'
                    ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                    : 'border-gray-200 bg-white text-gray-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-gray-300'
                }`}
              >
                None (₹0)
              </button>
              {cashbackOptions.map((o) => {
                const active = pickedBankKey === o.key;
                const isSwipe = o.label === 'Full Swipe';
                return (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => setPickedBankKey(o.key)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? isSwipe
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-emerald-600 bg-emerald-600 text-white'
                        : isSwipe
                        ? 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800/50 dark:bg-blue-950/30 dark:text-blue-300'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                    }`}
                  >
                    {o.label} (−{formatInr(o.amt)})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tituOptions.length > 0 && (
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              3. Trade-in Top-up (TiTu)
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPickedTituKey('none')}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  pickedTituKey === 'none'
                    ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                    : 'border-gray-200 bg-white text-gray-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-gray-300'
                }`}
              >
                None (₹0)
              </button>
              {tituOptions.map((o) => {
                const active = pickedTituKey === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => setPickedTituKey(o.key)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                    }`}
                  >
                    −{formatInr(o.amt)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-gray-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 px-3 py-2.5 space-y-1 text-xs">
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Device MRP</span>
            <span className="font-semibold">{formatInr(mrpValue)}</span>
          </div>
          {pickedStore && (
            <div className="flex justify-between text-blue-700 dark:text-blue-300">
              <span>Store Discount ({pickedStore.label})</span>
              <span className="font-semibold">− {formatInr(pickedStore.amt)}</span>
            </div>
          )}
          {pickedBank && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
              <span>Bank Cashback ({pickedBank.label})</span>
              <span className="font-semibold">− {formatInr(pickedBank.amt)}</span>
            </div>
          )}
          {pickedTitu && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
              <span>Trade-in Top-up</span>
              <span className="font-semibold">− {formatInr(pickedTitu.amt)}</span>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-gray-100 dark:border-zinc-800 pt-1.5 text-sm font-extrabold text-gray-950 dark:text-white">
            <span>Effective Price</span>
            <span className="text-base text-emerald-700 dark:text-emerald-400">
              {effectivePrice !== null ? formatInr(effectivePrice) : '—'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <OfferShell title="Bank Offers" icon={<CreditCard className="h-4 w-4" />}>
      {device && (
        <p className="-mt-1 mb-3 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <span>For</span>
          <strong className="font-bold text-gray-900 dark:text-white">{deviceLabel(device)}</strong>
          {formatDeviceMrp(device.name) && (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-extrabold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              {formatDeviceMrp(device.name)}
            </span>
          )}
        </p>
      )}

      {load.status === 'error' ? (
        <OfferLoadError message={load.message} onRetry={reload} />
      ) : load.status === 'loading' && device ? (
        <OfferLoading />
      ) : !device ? (
        <OfferMessage>Pick a device in the Store Offers search to see eligible bank offers.</OfferMessage>
      ) : data && !data.hasData ? (
        <OfferMessage tone="warn">Offers haven’t been loaded yet. Ask an administrator to import the offer file.</OfferMessage>
      ) : data && data.bank.length === 0 ? (
        <OfferMessage>{data.upcoming.bank ? `Bank offers for this product start on ${formatDay(data.upcoming.bank)}.` : 'No active bank offer available for this product.'}</OfferMessage>
      ) : (
        <>
          {/* Split Bank Offers vs Loans & Finance */}
          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl border border-gray-200/80 bg-gray-100/80 p-1 dark:border-zinc-700 dark:bg-zinc-800/70">
            <button
              type="button"
              onClick={() => setTab('bank')}
              className={`rounded-lg py-1.5 text-xs font-bold transition ${
                tab === 'bank'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-zinc-700/60'
              }`}
            >
              Bank Offers
            </button>
            <button
              type="button"
              onClick={() => setTab('loan')}
              className={`rounded-lg py-1.5 text-xs font-bold transition ${
                tab === 'loan'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-zinc-700/60'
              }`}
            >
              Loans &amp; Finance
            </button>
          </div>

          {tab === 'bank' && (
            <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by bank">
              <button type="button" onClick={() => setFilter('All')} aria-pressed={filter === 'All'} className={chip(filter === 'All', false, xmas)}>
                All
              </button>
              {BANK_GROUPS.map((g) => {
                const n = counts?.[g] ?? 0;
                return (
                  <button key={g} type="button" disabled={n === 0} onClick={() => setFilter(g)} aria-pressed={filter === g} className={chip(filter === g, n === 0, xmas)}>
                    {g}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-4">
            {sections.map((s) => (
              <React.Fragment key={s.key}>
                {s.key === 'tradein' && renderEffectivePriceBox()}
                <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 dark:text-gray-400">{s.title}</p>
                {s.note && <p className="mb-1.5 text-[11px] text-gray-400">{s.note}</p>}
                <ul className="mt-1.5 space-y-2">
                  {s.items.map((it) => {
                    const lowerLabel = it.label.toLowerCase();
                    const isSingleSwipe = lowerLabel.includes('non-emi') || lowerLabel.includes('full-payment') || lowerLabel.includes('full swipe');
                    const isGreen =
                      s.key === 'tradein' ||
                      lowerLabel.includes('trade-in') ||
                      lowerLabel.includes('titu') ||
                      (s.key === 'cashback' && !isSingleSwipe);
                    const cardTone = isSingleSwipe
                      ? 'border-blue-200/90 bg-blue-50/75 dark:border-blue-800/50 dark:bg-blue-950/30'
                      : isGreen
                      ? 'border-emerald-200/90 bg-emerald-50/75 dark:border-emerald-800/50 dark:bg-emerald-950/30'
                      : 'border-gray-100 bg-white/80 dark:border-white/10 dark:bg-zinc-900/50';
                    const amtBadge = xmas
                      ? 'bg-[#fdebed] text-[#a30f26] dark:bg-[#4a1620] dark:text-[#ffc2c9]'
                      : isSingleSwipe
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200'
                      : isGreen
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                      : 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300';
                    return (
                      <li key={it.key} className={`rounded-2xl border px-3.5 py-3 ${cardTone}`}>
                        <div className="flex items-start justify-between gap-3">
                          <p className="min-w-0 text-sm font-bold text-gray-950 dark:text-white">{it.label}</p>
                          {it.amount !== null && s.key !== 'instalment' && s.key !== 'loan' && (
                            <span className={`shrink-0 rounded-xl px-2.5 py-1 text-sm font-extrabold ${amtBadge}`}>{formatInr(it.amount)}</span>
                          )}
                        </div>
                        {it.details && <p className="mt-1 whitespace-pre-line text-xs text-gray-600 dark:text-gray-300">{it.details}</p>}
                        <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400">{it.banks.join(' · ')}</p>
                        {(it.validFrom || it.validUntil) && (
                          <p className="text-[11px] text-gray-400">
                            {it.validFrom && it.validUntil ? `Valid ${formatDay(it.validFrom)} – ${formatDay(it.validUntil)}` : it.validFrom ? `From ${formatDay(it.validFrom)}` : `Until ${formatDay(it.validUntil!)}`}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
                </div>
              </React.Fragment>
            ))}
            {tab === 'bank' && !sections.some((s) => s.key === 'tradein') && renderEffectivePriceBox()}
            {sections.length === 0 && (
              <OfferMessage>
                {tab === 'loan'
                  ? 'No loan or finance scheme available for this product.'
                  : `No ${filter} offer for this product. Choose another bank filter.`}
              </OfferMessage>
            )}
          </div>

          <p className="mt-3 text-[11px] text-gray-400">Store and bank offers can be combined. They are shown separately.</p>
          {terms.length > 0 && (
            <details className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              <summary className="cursor-pointer font-semibold">Terms and conditions</summary>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {terms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}

      {data?.lastUpdated && <p className="mt-3 border-t border-gray-100 pt-2 text-[11px] text-gray-400 dark:border-white/10">Offer data last updated {formatUpdated(data.lastUpdated)}</p>}
    </OfferShell>
  );
}
