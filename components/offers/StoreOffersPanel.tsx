'use client';

import React from 'react';
import { Tag } from 'lucide-react';
import { DeviceSearch } from '@/components/offers/DeviceSearch';
import { useOffers } from '@/components/offers/OffersContext';
import { OfferLoadError, OfferLoading, OfferMessage, OfferShell, useOfferTheme } from '@/components/offers/OfferShell';
import { formatDay } from '@/lib/offers/dates';
import { groupStoreOffers, storeValueLabel, uniqueTerms } from '@/lib/offers/present';
import type { StoreOfferData } from '@/lib/offers/types';

/** Dates are shown only when the sheet has them; an offer with neither date shows no validity line. */
function validity(o: { validFrom: string | null; validUntil: string | null }): string | null {
  if (o.validFrom && o.validUntil) return `${formatDay(o.validFrom)} – ${formatDay(o.validUntil)}`;
  if (o.validFrom) return `From ${formatDay(o.validFrom)}`;
  if (o.validUntil) return `Until ${formatDay(o.validUntil)}`;
  return null;
}

function isWithExchange(tradeIn: string | null): boolean {
  const t = (tradeIn ?? '').toLowerCase();
  return (t.includes('with cashify') || t.includes('with exchange')) && !t.includes('without');
}

function isWithoutExchange(tradeIn: string | null): boolean {
  const t = (tradeIn ?? '').toLowerCase();
  return t.includes('without cashify') || t.includes('without exchange') || t.includes('unconditional');
}

function OfferRow({
  o,
  compact = false,
  tone = 'neutral',
}: {
  o: StoreOfferData;
  compact?: boolean;
  tone?: 'without-exchange' | 'with-exchange' | 'neutral';
}) {
  const value = storeValueLabel(o);
  const xmas = useOfferTheme() === 'Christmas';
  const badge = xmas
    ? 'bg-[#fdebed] text-[#a30f26] dark:bg-[#4a1620] dark:text-[#ffc2c9]'
    : tone === 'without-exchange'
    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200'
    : tone === 'with-exchange'
    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200';
  const boxCls =
    tone === 'without-exchange'
      ? 'border-blue-200/90 bg-blue-50/75 dark:border-blue-800/50 dark:bg-blue-950/30'
      : tone === 'with-exchange'
      ? 'border-emerald-200/90 bg-emerald-50/75 dark:border-emerald-800/50 dark:bg-emerald-950/30'
      : 'border-gray-100 bg-white/90 dark:border-white/10 dark:bg-zinc-900/60';
  const heading = compact
    ? o.customer !== 'All Customers'
      ? o.customer
      : o.offerType
    : (o.tradeIn ?? o.offerType)
        .replace(/without cashify/i, 'Without Exchange')
        .replace(/with cashify/i, 'With Exchange');
  if (compact) {
    return (
      <li className={`min-w-0 flex flex-col gap-1.5 rounded-2xl border p-3 ${boxCls}`}>
        {value && (
          <span className={`self-start rounded-lg px-2 py-1 text-xs font-extrabold leading-none ${badge}`}>
            {value}
          </span>
        )}
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs font-bold leading-snug text-gray-950 dark:text-white">{heading}</p>
          <p className="text-[11px] leading-snug text-gray-600 dark:text-gray-300 break-words">{o.offerText}</p>
          {validity(o) && <p className="pt-0.5 text-[10px] leading-tight text-gray-400">{validity(o)}</p>}
        </div>
      </li>
    );
  }
  return (
    <li className={`flex items-start gap-3 rounded-2xl border px-3.5 py-3 ${boxCls}`}>
      {value && (
        <span className={`shrink-0 rounded-xl px-2.5 py-1.5 text-sm font-extrabold leading-tight ${badge}`}>{value}</span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-gray-950 dark:text-white">{heading}</p>
        <p className="text-xs text-gray-600 dark:text-gray-300">{o.offerText}</p>
        {validity(o) && <p className="mt-0.5 text-[11px] text-gray-400">{validity(o)}</p>}
      </div>
    </li>
  );
}

function SplitTradeInGroup({ rows }: { rows: StoreOfferData[] }) {
  const withoutRows = rows.filter((o) => isWithoutExchange(o.tradeIn));
  const withRows = rows.filter((o) => isWithExchange(o.tradeIn));
  const otherRows = rows.filter((o) => !isWithoutExchange(o.tradeIn) && !isWithExchange(o.tradeIn));

  if (withoutRows.length === 0 || withRows.length === 0) {
    return (
      <ul className="space-y-2">
        {rows.map((o) => {
          const tone = isWithoutExchange(o.tradeIn)
            ? 'without-exchange'
            : isWithExchange(o.tradeIn)
            ? 'with-exchange'
            : 'neutral';
          return <OfferRow key={o.offerId} o={o} tone={tone} />;
        })}
      </ul>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0 space-y-1.5">
          <p className="px-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">Without Exchange</p>
          <ul className="space-y-2">
            {withoutRows.map((o) => (
              <OfferRow key={o.offerId} o={o} compact tone="without-exchange" />
            ))}
          </ul>
        </div>
        <div className="min-w-0 space-y-1.5">
          <p className="px-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">With Exchange</p>
          <ul className="space-y-2">
            {withRows.map((o) => (
              <OfferRow key={o.offerId} o={o} compact tone="with-exchange" />
            ))}
          </ul>
        </div>
      </div>
      {otherRows.length > 0 && (
        <ul className="space-y-2">
          {otherRows.map((o) => (
            <OfferRow key={o.offerId} o={o} />
          ))}
        </ul>
      )}
    </div>
  );
}

export function StoreOffersPanel() {
  const { device, load, reload } = useOffers();
  const data = load.status === 'ready' ? load.data : null;
  const groups = data ? groupStoreOffers(data.store) : [];
  const terms = data ? uniqueTerms(data.store) : [];

  return (
    <OfferShell title="Store Offers" icon={<Tag className="h-4 w-4" />}>
      <DeviceSearch />

      <div className="mt-3">
        {load.status === 'error' ? (
          <OfferLoadError message={load.message} onRetry={reload} />
        ) : load.status === 'loading' && device ? (
          <OfferLoading />
        ) : !device ? (
          <OfferMessage>Search a device above to see its store offers.</OfferMessage>
        ) : data && !data.hasData ? (
          <OfferMessage tone="warn">Offers haven’t been loaded yet. Ask an administrator to import the offer file.</OfferMessage>
        ) : data && data.store.length === 0 ? (
          <OfferMessage>
            {data.upcoming.store ? `Store offers for this product start on ${formatDay(data.upcoming.store)}.` : 'No active store offer available for this product.'}
          </OfferMessage>
        ) : (
          <div className="space-y-3">
            {groups.map((g, i) => (
              <div key={g.title ?? i}>
                {g.title && <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-gray-500 dark:text-gray-400">{g.title}</p>}
                <SplitTradeInGroup rows={g.rows} />
              </div>
            ))}
            {terms.length > 0 && (
              <details className="text-xs text-gray-500 dark:text-gray-400">
                <summary className="cursor-pointer font-semibold">Terms and conditions</summary>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {terms.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </div>
    </OfferShell>
  );
}
