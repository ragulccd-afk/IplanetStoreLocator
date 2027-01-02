'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Info, Package, Search, ShieldCheck, ShieldPlus, Smartphone } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import {
  MICROSOFT_PLANS,
  PLAN_CATEGORIES,
  PROTECTION_PLANS,
  type PlanBrand,
  type PlanCategory,
} from '@/lib/protectionPlans';

export default function AcPlusPage() {
  const router = useRouter();
  const [brand, setBrand] = useState<PlanBrand>('APPLECARE_PLUS');
  const [category, setCategory] = useState<'ALL' | PlanCategory>('ALL');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(PROTECTION_PLANS[0].id);
  const [showAc1Yr, setShowAc1Yr] = useState(false);

  const availablePlans = useMemo(() => {
    return PROTECTION_PLANS.filter((p) => {
      if (brand === 'PROTECT_PLUS' && p.protect1Yr === '—' && p.protect2Yr === '—') {
        return false;
      }
      if (category !== 'ALL' && p.category !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return p.model.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [brand, category, query]);

  const selectedPlan = useMemo(() => {
    return (
      availablePlans.find((p) => p.id === selectedId) ??
      availablePlans[0] ??
      PROTECTION_PLANS.find((p) => p.id === selectedId) ??
      PROTECTION_PLANS[0]
    );
  }, [availablePlans, selectedId]);

  const handleSelectBrand = (next: PlanBrand) => {
    setBrand(next);
    if (next === 'PROTECT_PLUS' && category === 'Home') {
      setCategory('ALL');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-pal-page dark:bg-pal-page-dark text-pal-ink dark:text-pal-page">
      <Navbar />

      <main className="relative z-[1] flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/8 dark:border-white/10 bg-white/85 dark:bg-pal-card-dark/85 px-4 py-3 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-100 dark:bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-gray-950 dark:text-white">
                AC+, Protect+ &amp; Microsoft
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Choose AppleCare+, Protect+, or Microsoft 365 / Office 2024 plans &amp; pricing
              </p>
            </div>
          </div>
        </div>

        {/* Step 1: Choose AppleCare+, Protect+, or Microsoft */}
        <section className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            1. Choose Plan / Package
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleSelectBrand('APPLECARE_PLUS')}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                brand === 'APPLECARE_PLUS'
                  ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/40 shadow-sm ring-2 ring-blue-500/20'
                  : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-pal-card-dark hover:border-blue-300'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  brand === 'APPLECARE_PLUS'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
                }`}
              >
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-gray-950 dark:text-white">
                    AppleCare+
                  </span>
                  {brand === 'APPLECARE_PLUS' && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">
                  Official AppleCare+ 1-Year / Annual &amp; 2-Year (3-Year for Mac) plans
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectBrand('PROTECT_PLUS')}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                brand === 'PROTECT_PLUS'
                  ? 'border-emerald-600 bg-emerald-50/90 dark:bg-emerald-950/40 shadow-sm ring-2 ring-emerald-500/20'
                  : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-pal-card-dark hover:border-emerald-300'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  brand === 'PROTECT_PLUS'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                }`}
              >
                <ShieldPlus className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-gray-950 dark:text-white">
                    Protect+
                  </span>
                  {brand === 'PROTECT_PLUS' && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">
                  Protect+ with AppleCare Services (Authorized Resellers, 1-Yr &amp; 2-Yr Mac)
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectBrand('MICROSOFT')}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                brand === 'MICROSOFT'
                  ? 'border-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/40 shadow-sm ring-2 ring-indigo-500/20'
                  : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-pal-card-dark hover:border-indigo-300'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  brand === 'MICROSOFT'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                }`}
              >
                <Package className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-gray-950 dark:text-white">
                    Microsoft
                  </span>
                  {brand === 'MICROSOFT' && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  )}
                </div>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">
                  Microsoft 365 Personal, Family, Business Standard &amp; Office Home 2024
                </p>
              </div>
            </button>
          </div>
        </section>

        {brand === 'MICROSOFT' ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MICROSOFT_PLANS.map((ms) => (
              <div
                key={ms.id}
                className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-pal-card-dark p-5 shadow-sm flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        SKU: {ms.sku} · {ms.billing}
                      </span>
                      <h2 className="mt-0.5 text-base font-extrabold text-gray-950 dark:text-white">
                        {ms.name}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 px-3 py-1.5 text-sm font-extrabold text-indigo-700 dark:text-indigo-300">
                      ₹{ms.priceInr.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="space-y-1.5 rounded-xl bg-gray-50 dark:bg-zinc-900/70 p-3 text-xs text-gray-700 dark:text-gray-300">
                    <p><strong>Users &amp; Devices:</strong> {ms.usersDevices}</p>
                    <p><strong>Included Apps:</strong> {ms.apps}</p>
                    <p><strong>Cloud Storage:</strong> {ms.cloudStorage}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-[11px] text-gray-600 dark:text-gray-400">
                  <Info className="h-3.5 w-3.5 shrink-0 text-indigo-500 mt-0.5" />
                  <span>{ms.highlights}</span>
                </div>
              </div>
            ))}
          </section>
        ) : (
          <>
        {/* Step 2: Device Selection */}
        <section className="rounded-2xl border border-black/8 dark:border-white/10 bg-white/95 dark:bg-pal-card-dark p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              2. Select Device
            </p>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search device model…"
                className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 pl-8 pr-3 py-1.5 text-xs text-gray-900 dark:text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('ALL')}
              className={`rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                category === 'ALL'
                  ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                  : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:bg-gray-100'
              }`}
            >
              All
            </button>
            {PLAN_CATEGORIES.filter((c) => !(brand === 'PROTECT_PLUS' && c === 'Home')).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                  category === c
                    ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                    : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:bg-gray-100'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Dropdown + Quick-pick device list */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="ac-device-select" className="sr-only">
                Device Model
              </label>
              <select
                id="ac-device-select"
                value={selectedPlan?.id ?? ''}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 px-3 py-2.5 text-sm font-semibold text-gray-950 dark:text-white outline-none focus:border-blue-500"
              >
                {availablePlans.length === 0 ? (
                  <option value="">No matching devices</option>
                ) : (
                  availablePlans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.category} — {p.model}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </section>

        {/* Step 3: Selected Device Price & Plans */}
        {selectedPlan && (
          <section className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-pal-card-dark p-5 shadow-md space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-200">
                  <Smartphone className="h-4 w-4" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {selectedPlan.category}
                  </span>
                  <h2 className="text-lg font-extrabold tracking-tight text-gray-950 dark:text-white">
                    {selectedPlan.model}
                  </h2>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  brand === 'APPLECARE_PLUS'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                }`}
              >
                {brand === 'APPLECARE_PLUS' ? 'AppleCare+' : 'Protect+'}
              </span>
            </div>

            {brand === 'APPLECARE_PLUS' ? (
              <div className="space-y-3">
                <div className="rounded-2xl border-2 border-blue-600 dark:border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                      {selectedPlan.category === 'Mac' ? '3-Year Upfront Plan (Mac)' : '2-Year Plan'}
                    </p>
                    <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                      Recommended
                    </span>
                  </div>
                  <p className="mt-1.5 text-3xl font-extrabold text-gray-950 dark:text-white">
                    {selectedPlan.ac2Yr}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200/90 dark:border-amber-800/50 bg-amber-50/60 dark:bg-amber-950/25 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        1-Year / Annual Plan
                      </p>
                      <p className="text-[11px] text-amber-700 dark:text-amber-400">
                        Do not promote — share only if the customer specifically asks
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAc1Yr((v) => !v)}
                      className="rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition"
                    >
                      {showAc1Yr ? 'Hide 1-Yr Price' : 'Customer Asked? Show 1-Yr'}
                    </button>
                  </div>
                  {showAc1Yr && (
                    <p className="mt-2 text-xl font-extrabold text-gray-950 dark:text-white">
                      {selectedPlan.ac1Yr}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/60 dark:bg-emerald-950/30 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    1-Year Protect+ Plan
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-950 dark:text-white">
                    {selectedPlan.protect1Yr}
                  </p>
                </div>
                <div className="rounded-2xl border border-teal-200/80 dark:border-teal-800/50 bg-teal-50/60 dark:bg-teal-950/30 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                    2-Year Protect+ Plan
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-950 dark:text-white">
                    {selectedPlan.protect2Yr}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-xl bg-gray-50 dark:bg-zinc-900/70 px-3.5 py-2.5 text-xs text-gray-700 dark:text-gray-300">
              <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
              <span>
                <strong>Coverage &amp; Notes:</strong> {selectedPlan.notes}
              </span>
            </div>

            {/* Quick comparison strip */}
            <div className="rounded-xl border border-gray-200/80 dark:border-zinc-800 px-3.5 py-2.5 text-xs text-gray-600 dark:text-gray-300 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>
                  {brand === 'APPLECARE_PLUS' ? 'Protect+ Reference:' : 'AppleCare+ Reference:'}
                </strong>{' '}
                {brand === 'APPLECARE_PLUS'
                  ? `1-Yr: ${selectedPlan.protect1Yr} · 2-Yr: ${selectedPlan.protect2Yr}`
                  : `1-Yr: ${selectedPlan.ac1Yr} · 2/3-Yr: ${selectedPlan.ac2Yr}`}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleSelectBrand(brand === 'APPLECARE_PLUS' ? 'PROTECT_PLUS' : 'APPLECARE_PLUS')
                }
                className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Switch to {brand === 'APPLECARE_PLUS' ? 'Protect+' : 'AppleCare+'}
              </button>
            </div>
          </section>
        )}
          </>
        )}
      </main>
    </div>
  );
}
