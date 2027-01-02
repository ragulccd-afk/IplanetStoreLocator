'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Power,
  Save,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { CURRENT_SEGMENTS, type SegmentModel } from '@/lib/offers/currentSegment';
import { BANK_OFFER_TYPES, EMI_TYPES, STORE_DISCOUNT_TYPES } from '@/lib/offers/types';
import type { BankOfferData, StoreOfferData } from '@/lib/offers/types';
import { formatDay } from '@/lib/offers/dates';
import { formatInr, storeValueLabel } from '@/lib/offers/present';

type RowState = 'live' | 'upcoming' | 'ended' | 'inactive';

interface OfferItem<T> {
  id: string;
  state: RowState;
  data: T;
}

interface BankGroup {
  key: string;
  offerType: string;
  emiType: string;
  amount: number | null;
  percent: number | null;
  details: string | null;
  validFrom: string | null;
  validUntil: string | null;
  items: OfferItem<BankOfferData>[];
}

const CARD_BANKS = [
  'Axis Bank',
  'ICICI Bank',
  'SBI Card',
  'HDFC Bank',
  'Kotak Bank',
  'American Express',
  'Cashify',
  'Servify',
] as const;

const LOAN_PARTNERS = [
  'Bajaj Finance',
  'HDB',
  'ICICI',
  'IDFC First',
  'TVS Credit',
  'HDFC',
  'Pine Labs',
] as const;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function matchesModel(modelName: string, productName: string, matchText?: string): boolean {
  const target = norm(modelName);
  const p = norm(productName || '');
  if (!target) return false;
  if (p === target) return true;
  if (matchText && norm(matchText) === target) return true;
  return false;
}

const STATE_BADGE: Record<RowState, string> = {
  live: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  upcoming: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  ended: 'bg-gray-200 text-gray-700 dark:bg-zinc-800 dark:text-gray-300',
  inactive: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300',
};

const INPUT_CLS =
  'w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white';

export function CurrentSegmentOffers({ onChanged }: { onChanged?: () => void }) {
  const [segId, setSegId] = useState(CURRENT_SEGMENTS[0].id);
  const [selectedModel, setSelectedModel] = useState<SegmentModel>(CURRENT_SEGMENTS[0].models[0]);
  const [storeItems, setStoreItems] = useState<OfferItem<StoreOfferData>[]>([]);
  const [bankItems, setBankItems] = useState<OfferItem<BankOfferData>[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  // Store Discount Add Form (pre-tagged Without Exchange or With Exchange)
  const [storeAddMode, setStoreAddMode] = useState<'Without Exchange' | 'With Exchange' | null>(null);
  const [storeForm, setStoreForm] = useState({
    offerType: 'Unconditional Flat Off',
    customer: 'All customers',
    discountType: 'Amount (₹)' as (typeof STORE_DISCOUNT_TYPES)[number],
    discountValue: '',
    offerText: '',
    validFrom: '',
    validUntil: '',
  });

  // Inline edit for a Store offer
  const [editStore, setEditStore] = useState<{
    id: string;
    value: string;
    text: string;
    validFrom: string;
    validUntil: string;
  } | null>(null);

  // Bank Offer Add Form (multi-bank clickable chips)
  const [bankAddOpen, setBankAddOpen] = useState(false);
  const [selectedBanks, setSelectedBanks] = useState<string[]>(['Axis Bank', 'ICICI Bank', 'SBI Card']);
  const [customBank, setCustomBank] = useState('');
  const [bankForm, setBankForm] = useState({
    offerType: BANK_OFFER_TYPES[0] as string,
    emiType: 'EMI' as (typeof EMI_TYPES)[number],
    amount: '',
    percent: '',
    minTxn: '',
    details: '',
    validFrom: '',
    validUntil: '',
  });

  // Loan Scheme Add Form (multi-partner clickable chips)
  const [loanAddOpen, setLoanAddOpen] = useState(false);
  const [selectedLoanPartners, setSelectedLoanPartners] = useState<string[]>([
    'Bajaj Finance',
    'HDB',
    'ICICI',
    'IDFC First',
    'TVS Credit',
  ]);
  const [customLoanPartner, setCustomLoanPartner] = useState('');
  const [loanForm, setLoanForm] = useState({
    details: '0%-0-9; 20%-0-12; 33%-0-12',
    validFrom: '',
    validUntil: '',
  });

  // Inline edit for a whole Bank Offer Group (updates all banks in the group together)
  const [editGroup, setEditGroup] = useState<{
    key: string;
    amount: string;
    percent: string;
    details: string;
    validFrom: string;
    validUntil: string;
  } | null>(null);

  // Bulk date update for the selected model
  const [bulkFrom, setBulkFrom] = useState('');
  const [bulkUntil, setBulkUntil] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, bRes] = await Promise.all([
        fetch('/api/admin/offers/items?kind=store', { cache: 'no-store' }),
        fetch('/api/admin/offers/items?kind=bank', { cache: 'no-store' }),
      ]);
      const [sData, bData] = await Promise.all([sRes.json().catch(() => ({})), bRes.json().catch(() => ({}))]);
      setStoreItems(Array.isArray(sData.items) ? sData.items : []);
      setBankItems(Array.isArray(bData.items) ? bData.items : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const activeSegment = CURRENT_SEGMENTS.find((s) => s.id === segId) ?? CURRENT_SEGMENTS[0];

  const modelStats = useMemo(() => {
    const map = new Map<string, { live: number; total: number }>();
    for (const seg of CURRENT_SEGMENTS) {
      for (const m of seg.models) {
        const sMatches = storeItems.filter((i) => matchesModel(m.name, i.data.productName));
        const bMatches = bankItems.filter((i) => matchesModel(m.name, i.data.productName, i.data.matchText));
        const all = [...sMatches, ...bMatches];
        map.set(m.name, {
          total: all.length,
          live: all.filter((x) => x.state === 'live').length,
        });
      }
    }
    return map;
  }, [storeItems, bankItems]);

  const modelStoreOffers = useMemo(
    () => storeItems.filter((i) => matchesModel(selectedModel.name, i.data.productName)),
    [storeItems, selectedModel]
  );
  const withoutExchangeOffers = useMemo(
    () => modelStoreOffers.filter((i) => !/(with cashify|with exchange)/i.test(i.data.tradeIn ?? '') || /without/i.test(i.data.tradeIn ?? '')),
    [modelStoreOffers]
  );
  const withExchangeOffers = useMemo(
    () => modelStoreOffers.filter((i) => /(with cashify|with exchange)/i.test(i.data.tradeIn ?? '') && !/without/i.test(i.data.tradeIn ?? '')),
    [modelStoreOffers]
  );

  const modelBankOffers = useMemo(
    () => bankItems.filter((i) => matchesModel(selectedModel.name, i.data.productName, i.data.matchText)),
    [bankItems, selectedModel]
  );

  // Group bank offers that share the same offerType + emiType + amount + percent + details
  const bankGroups = useMemo<BankGroup[]>(() => {
    const map = new Map<string, BankGroup>();
    for (const item of modelBankOffers) {
      const d = item.data;
      const key = `${d.offerType}|${d.emiType}|${d.amount ?? ''}|${d.percent ?? ''}|${d.details ?? ''}`;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(key, {
          key,
          offerType: d.offerType,
          emiType: d.emiType,
          amount: d.amount,
          percent: d.percent,
          details: d.details,
          validFrom: d.validFrom,
          validUntil: d.validUntil,
          items: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [modelBankOffers]);

  const cardBankGroups = useMemo(
    () => bankGroups.filter((g) => g.offerType.toLowerCase() !== 'loan scheme'),
    [bankGroups]
  );
  const loanGroups = useMemo(
    () => bankGroups.filter((g) => g.offerType.toLowerCase() === 'loan scheme'),
    [bankGroups]
  );

  const toggleBankChip = (bank: string) => {
    setSelectedBanks((prev) => (prev.includes(bank) ? prev.filter((b) => b !== bank) : [...prev, bank]));
  };

  const toggleLoanPartnerChip = (partner: string) => {
    setSelectedLoanPartners((prev) =>
      prev.includes(partner) ? prev.filter((b) => b !== partner) : [...prev, partner]
    );
  };

  const addCustomBank = () => {
    const b = customBank.trim();
    if (!b) return;
    if (!selectedBanks.includes(b)) setSelectedBanks((prev) => [...prev, b]);
    setCustomBank('');
  };

  const addCustomLoanPartner = () => {
    const b = customLoanPartner.trim();
    if (!b) return;
    if (!selectedLoanPartners.includes(b)) setSelectedLoanPartners((prev) => [...prev, b]);
    setCustomLoanPartner('');
  };

  // Store offer actions
  const handleAddStoreOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeAddMode) return;
    setBusyKey('add-store');
    try {
      const val = storeForm.discountValue.trim() ? Number(storeForm.discountValue) : null;
      const autoText =
        storeForm.offerText.trim() ||
        (storeForm.discountType === 'Amount (₹)' && val
          ? `₹${val.toLocaleString('en-IN')} ${storeForm.offerType}`
          : storeForm.discountType === 'Percent' && val
          ? `${val}% ${storeForm.offerType}`
          : storeForm.offerType);
      const res = await fetch('/api/admin/offers/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'store',
          data: {
            category: selectedModel.offerCategory,
            productName: selectedModel.name,
            offerType: storeForm.offerType.trim(),
            tradeIn: storeAddMode,
            customer: storeForm.customer.trim() || 'All customers',
            discountType: storeForm.discountType,
            discountValue: val,
            isUpTo: false,
            combinable: true,
            offerText: autoText,
            validFrom: storeForm.validFrom || null,
            validUntil: storeForm.validUntil || null,
            status: 'Active',
          },
        }),
      });
      const b = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((b.errors && b.errors[0]) || 'Could not add store offer.');
      setStoreAddMode(null);
      setStoreForm((f) => ({ ...f, discountValue: '', offerText: '' }));
      setToast({ ok: true, text: `Added ${storeAddMode} offer for ${selectedModel.name}.` });
      await loadAll();
      onChanged?.();
    } catch (err) {
      setToast({ ok: false, text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  const saveStoreEdit = async () => {
    if (!editStore) return;
    const orig = storeItems.find((i) => i.id === editStore.id);
    if (!orig) return;
    setBusyKey(editStore.id);
    try {
      const num = editStore.value.trim() ? Number(editStore.value) : null;
      const res = await fetch(`/api/admin/offers/items/${editStore.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'store',
          data: {
            ...orig.data,
            discountValue: num,
            offerText: editStore.text.trim() || orig.data.offerText,
            validFrom: editStore.validFrom || null,
            validUntil: editStore.validUntil || null,
          },
        }),
      });
      if (!res.ok) throw new Error('Could not save store offer.');
      setEditStore(null);
      setToast({ ok: true, text: 'Store offer updated.' });
      await loadAll();
      onChanged?.();
    } catch (err) {
      setToast({ ok: false, text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  const toggleSingle = async (kind: 'store' | 'bank', item: OfferItem<StoreOfferData | BankOfferData>) => {
    setBusyKey(item.id);
    const nextStatus = item.data.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`/api/admin/offers/items/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, data: { ...item.data, status: nextStatus } }),
      });
      if (!res.ok) throw new Error('Could not toggle status.');
      await loadAll();
      onChanged?.();
    } catch {
      setToast({ ok: false, text: 'Status update failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  const deleteSingle = async (kind: 'store' | 'bank', id: string) => {
    if (!window.confirm('Delete this offer?')) return;
    setBusyKey(id);
    try {
      const res = await fetch(`/api/admin/offers/items/${id}?kind=${kind}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete.');
      setToast({ ok: true, text: 'Offer deleted.' });
      await loadAll();
      onChanged?.();
    } catch {
      setToast({ ok: false, text: 'Delete failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  // Bank group actions
  const handleAddBankOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedBanks.length === 0) {
      setToast({ ok: false, text: 'Select at least one eligible bank.' });
      return;
    }
    setBusyKey('add-bank');
    try {
      const res = await fetch('/api/admin/offers/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'bank',
          data: {
            bank: selectedBanks.join(';'),
            category: selectedModel.offerCategory,
            productName: selectedModel.name,
            matchType: 'Exact',
            matchText: selectedModel.name,
            offerType: bankForm.offerType,
            emiType: bankForm.emiType,
            amount: bankForm.amount.trim() ? Number(bankForm.amount) : null,
            percent: bankForm.percent.trim() ? Number(bankForm.percent) : null,
            minTxn: bankForm.minTxn.trim() ? Number(bankForm.minTxn) : null,
            details: bankForm.details.trim() || null,
            combinable: true,
            validFrom: bankForm.validFrom || null,
            validUntil: bankForm.validUntil || null,
            status: 'Active',
          },
        }),
      });
      const b = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((b.errors && b.errors[0]) || 'Could not add bank offer.');
      setBankAddOpen(false);
      setBankForm((f) => ({ ...f, amount: '', percent: '', details: '' }));
      setToast({ ok: true, text: `Added bank offer across ${selectedBanks.length} bank(s).` });
      await loadAll();
      onChanged?.();
    } catch (err) {
      setToast({ ok: false, text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddLoanScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedLoanPartners.length === 0) {
      setToast({ ok: false, text: 'Select at least one finance partner.' });
      return;
    }
    setBusyKey('add-loan');
    try {
      const res = await fetch('/api/admin/offers/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'bank',
          data: {
            bank: selectedLoanPartners.join(';'),
            category: selectedModel.offerCategory,
            productName: selectedModel.name,
            matchType: 'Exact',
            matchText: selectedModel.name,
            offerType: 'Loan Scheme',
            emiType: 'Loan',
            details: loanForm.details.trim() || null,
            combinable: true,
            validFrom: loanForm.validFrom || null,
            validUntil: loanForm.validUntil || null,
            status: 'Active',
          },
        }),
      });
      const b = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((b.errors && b.errors[0]) || 'Could not add loan scheme.');
      setLoanAddOpen(false);
      setToast({ ok: true, text: `Added Loan Scheme across ${selectedLoanPartners.length} partner(s).` });
      await loadAll();
      onChanged?.();
    } catch (err) {
      setToast({ ok: false, text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  const saveGroupEdit = async (group: BankGroup) => {
    if (!editGroup) return;
    setBusyKey(group.key);
    try {
      const amt = editGroup.amount.trim() ? Number(editGroup.amount) : null;
      const pct = editGroup.percent.trim() ? Number(editGroup.percent) : null;
      await Promise.all(
        group.items.map((item) =>
          fetch(`/api/admin/offers/items/${item.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind: 'bank',
              data: {
                ...item.data,
                amount: amt,
                percent: pct,
                details: editGroup.details.trim() || null,
                validFrom: editGroup.validFrom || null,
                validUntil: editGroup.validUntil || null,
              },
            }),
          })
        )
      );
      setEditGroup(null);
      setToast({ ok: true, text: `Updated ${group.items.length} bank(s) in one shot.` });
      await loadAll();
      onChanged?.();
    } catch {
      setToast({ ok: false, text: 'Could not update bank group.' });
    } finally {
      setBusyKey(null);
    }
  };

  const toggleGroupStatus = async (group: BankGroup) => {
    setBusyKey(group.key);
    const anyActive = group.items.some((i) => i.data.status === 'Active');
    const nextStatus = anyActive ? 'Inactive' : 'Active';
    try {
      await Promise.all(
        group.items.map((item) =>
          fetch(`/api/admin/offers/items/${item.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kind: 'bank', data: { ...item.data, status: nextStatus } }),
          })
        )
      );
      setToast({ ok: true, text: `Marked ${group.items.length} bank(s) ${nextStatus}.` });
      await loadAll();
      onChanged?.();
    } catch {
      setToast({ ok: false, text: 'Could not toggle group.' });
    } finally {
      setBusyKey(null);
    }
  };

  const toggleBankInGroup = async (group: BankGroup, bankName: string) => {
    const existing = group.items.find((i) => i.data.bank.toLowerCase() === bankName.toLowerCase());
    setBusyKey(`${group.key}-${bankName}`);
    try {
      if (existing) {
        await fetch(`/api/admin/offers/items/${existing.id}?kind=bank`, { method: 'DELETE' });
        setToast({ ok: true, text: `Removed ${bankName} from this offer.` });
      } else {
        const sample = group.items[0]?.data;
        if (!sample) return;
        await fetch('/api/admin/offers/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kind: 'bank',
            data: {
              ...sample,
              offerId: '',
              bank: bankName,
            },
          }),
        });
        setToast({ ok: true, text: `Added ${bankName} to this offer.` });
      }
      await loadAll();
      onChanged?.();
    } catch {
      setToast({ ok: false, text: 'Could not update bank eligibility.' });
    } finally {
      setBusyKey(null);
    }
  };

  const applyBulkDates = async () => {
    if (!bulkFrom && !bulkUntil) {
      setToast({ ok: false, text: 'Pick a Valid From or Valid Until date first.' });
      return;
    }
    const total = modelStoreOffers.length + modelBankOffers.length;
    if (total === 0) return;
    setBulkBusy(true);
    try {
      await Promise.all([
        ...modelStoreOffers.map((item) =>
          fetch(`/api/admin/offers/items/${item.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind: 'store',
              data: {
                ...item.data,
                status: 'Active',
                validFrom: bulkFrom || item.data.validFrom,
                validUntil: bulkUntil || item.data.validUntil,
              },
            }),
          })
        ),
        ...modelBankOffers.map((item) =>
          fetch(`/api/admin/offers/items/${item.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind: 'bank',
              data: {
                ...item.data,
                status: 'Active',
                validFrom: bulkFrom || item.data.validFrom,
                validUntil: bulkUntil || item.data.validUntil,
              },
            }),
          })
        ),
      ]);
      setToast({ ok: true, text: `Updated dates & activated ${total} offer(s) for ${selectedModel.name}.` });
      await loadAll();
      onChanged?.();
    } catch {
      setToast({ ok: false, text: 'Bulk date update failed.' });
    } finally {
      setBulkBusy(false);
    }
  };

  const renderStoreCard = (item: OfferItem<StoreOfferData>) => {
    const isEd = editStore?.id === item.id;
    return (
      <div
        key={item.id}
        className="rounded-xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-2"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-gray-950 dark:text-white">{item.data.offerType}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATE_BADGE[item.state]}`}>
                {item.state}
              </span>
            </div>
            {!isEd && (
              <p className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-300">
                <strong>{storeValueLabel(item.data) ?? item.data.offerText}</strong> · {item.data.customer} ·{' '}
                {item.data.validFrom ? formatDay(item.data.validFrom) : 'Any'} –{' '}
                {item.data.validUntil ? formatDay(item.data.validUntil) : 'No end'}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isEd ? (
              <>
                <button
                  type="button"
                  onClick={saveStoreEdit}
                  disabled={busyKey === item.id}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white"
                >
                  <Save className="h-3 w-3" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditStore(null)}
                  className="rounded-lg border border-gray-200 dark:border-zinc-700 px-2 py-1 text-[11px]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={busyKey === item.id}
                  onClick={() => toggleSingle('store', item)}
                  title="Toggle Active / Inactive"
                  className="rounded-lg border border-gray-200 dark:border-zinc-700 p-1 text-gray-600 hover:text-emerald-600"
                >
                  <Power className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditStore({
                      id: item.id,
                      value: item.data.discountValue != null ? String(item.data.discountValue) : '',
                      text: item.data.offerText,
                      validFrom: item.data.validFrom ?? '',
                      validUntil: item.data.validUntil ?? '',
                    })
                  }
                  title="Edit"
                  className="rounded-lg border border-gray-200 dark:border-zinc-700 p-1 text-gray-600 hover:text-blue-600"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busyKey === item.id}
                  onClick={() => deleteSingle('store', item.id)}
                  title="Delete"
                  className="rounded-lg border border-gray-200 dark:border-zinc-700 p-1 text-gray-600 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
        {isEd && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
            <input
              type="number"
              value={editStore.value}
              onChange={(e) => setEditStore({ ...editStore, value: e.target.value })}
              placeholder="Value"
              className={INPUT_CLS}
            />
            <input
              type="text"
              value={editStore.text}
              onChange={(e) => setEditStore({ ...editStore, text: e.target.value })}
              placeholder="Offer text"
              className={INPUT_CLS}
            />
            <input
              type="date"
              value={editStore.validFrom}
              onChange={(e) => setEditStore({ ...editStore, validFrom: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              type="date"
              value={editStore.validUntil}
              onChange={(e) => setEditStore({ ...editStore, validUntil: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="rounded-3xl border border-gray-200/80 bg-white p-5 sm:p-6 dark:border-white/10 dark:bg-pal-card-dark space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <Layers className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-gray-950 dark:text-white">
              Current Segment — Quick Model Offers
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Select a model to manage <strong>Store Discount</strong> (Without / With Exchange) and{' '}
              <strong>Bank Offers</strong> (grouped by cashback with clickable banks).
            </p>
          </div>
        </div>
        {toast && (
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
              toast.ok
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
            }`}
          >
            {toast.ok && <CheckCircle2 className="h-3.5 w-3.5" />}
            <span>{toast.text}</span>
          </div>
        )}
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CURRENT_SEGMENTS.map((seg) => (
          <button
            key={seg.id}
            type="button"
            onClick={() => {
              setSegId(seg.id);
              setSelectedModel(seg.models[0]);
              setEditStore(null);
              setEditGroup(null);
              setStoreAddMode(null);
              setBankAddOpen(false);
            }}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
              segId === seg.id
                ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:bg-gray-100'
            }`}
          >
            {seg.label}
          </button>
        ))}
      </div>

      {/* Model grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {activeSegment.models.map((m) => {
          const st = modelStats.get(m.name) ?? { live: 0, total: 0 };
          const active = selectedModel.name === m.name;
          return (
            <button
              key={m.name}
              type="button"
              onClick={() => {
                setSelectedModel(m);
                setEditStore(null);
                setEditGroup(null);
                setStoreAddMode(null);
                setBankAddOpen(false);
              }}
              className={`rounded-2xl border p-3 text-left transition ${
                active
                  ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 ring-2 ring-blue-500/20'
                  : 'border-gray-200/90 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/50 hover:border-blue-300'
              }`}
            >
              <p className="text-xs font-extrabold text-gray-950 dark:text-white truncate">{m.name}</p>
              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                <strong className={st.live > 0 ? 'text-emerald-600 dark:text-emerald-400' : ''}>{st.live}</strong> live ·{' '}
                {st.total} total
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Model Two-Compartment Workspace */}
      <div className="space-y-4">
        {/* Bulk date update bar */}
        {(modelStoreOffers.length > 0 || modelBankOffers.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/50 px-3.5 py-2.5">
            <Calendar className="h-3.5 w-3.5 text-gray-400 shrink-0" />
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {selectedModel.name} — Quick-set dates for all offers:
            </span>
            <input
              type="date"
              value={bulkFrom}
              onChange={(e) => setBulkFrom(e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-xs"
              aria-label="Bulk valid from"
            />
            <span className="text-xs text-gray-400">to</span>
            <input
              type="date"
              value={bulkUntil}
              onChange={(e) => setBulkUntil(e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-xs"
              aria-label="Bulk valid until"
            />
            <button
              type="button"
              disabled={bulkBusy}
              onClick={applyBulkDates}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {bulkBusy && <Loader2 className="h-3 w-3 animate-spin" />}
              Apply &amp; Activate All
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            Loading offers…
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* ── COMPARTMENT 1: STORE DISCOUNT (Without Exchange / With Exchange) ── */}
            <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/30 dark:bg-blue-950/15 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/60 dark:border-blue-900/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-950 dark:text-white">
                      Store Discount · {selectedModel.name}
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Separated by Without Exchange &amp; With Exchange
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick-add Store Discount form */}
              {storeAddMode && (
                <form
                  onSubmit={handleAddStoreOffer}
                  className="rounded-2xl border border-blue-300 dark:border-blue-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-blue-700 dark:text-blue-300">
                      Add Store Discount ({storeAddMode})
                    </span>
                    <button type="button" onClick={() => setStoreAddMode(null)} className="text-gray-400 hover:text-gray-700">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={storeForm.offerType}
                      onChange={(e) => setStoreForm({ ...storeForm, offerType: e.target.value })}
                      placeholder="Offer type (e.g. Flat Off)"
                      className={INPUT_CLS}
                    />
                    <div className="flex gap-1.5">
                      <select
                        value={storeForm.discountType}
                        onChange={(e) =>
                          setStoreForm({
                            ...storeForm,
                            discountType: e.target.value as (typeof STORE_DISCOUNT_TYPES)[number],
                          })
                        }
                        className={INPUT_CLS}
                      >
                        {STORE_DISCOUNT_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={storeForm.discountValue}
                        onChange={(e) => setStoreForm({ ...storeForm, discountValue: e.target.value })}
                        placeholder="₹ or %"
                        className={INPUT_CLS}
                      />
                    </div>
                    <input
                      type="text"
                      value={storeForm.offerText}
                      onChange={(e) => setStoreForm({ ...storeForm, offerText: e.target.value })}
                      placeholder="Offer text (optional)"
                      className={`${INPUT_CLS} sm:col-span-2`}
                    />
                    <input
                      type="date"
                      value={storeForm.validFrom}
                      onChange={(e) => setStoreForm({ ...storeForm, validFrom: e.target.value })}
                      className={INPUT_CLS}
                    />
                    <input
                      type="date"
                      value={storeForm.validUntil}
                      onChange={(e) => setStoreForm({ ...storeForm, validUntil: e.target.value })}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="submit"
                      disabled={busyKey === 'add-store'}
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      {busyKey === 'add-store' && <Loader2 className="h-3 w-3 animate-spin" />}
                      Save Store Discount
                    </button>
                  </div>
                </form>
              )}

              {/* Sub-section A: Without Exchange */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-800 dark:text-gray-200">
                    Without Exchange ({withoutExchangeOffers.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setStoreAddMode(storeAddMode === 'Without Exchange' ? null : 'Without Exchange')}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
                  >
                    <Plus className="h-3 w-3" /> Add Without Exchange
                  </button>
                </div>
                {withoutExchangeOffers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gray-200 dark:border-zinc-800 py-3 text-center text-[11px] text-gray-400">
                    No Without-Exchange store discount
                  </p>
                ) : (
                  withoutExchangeOffers.map(renderStoreCard)
                )}
              </div>

              {/* Sub-section B: With Exchange */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-800 dark:text-gray-200">
                    With Exchange ({withExchangeOffers.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setStoreAddMode(storeAddMode === 'With Exchange' ? null : 'With Exchange')}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-700"
                  >
                    <Plus className="h-3 w-3" /> Add With Exchange
                  </button>
                </div>
                {withExchangeOffers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gray-200 dark:border-zinc-800 py-3 text-center text-[11px] text-gray-400">
                    No With-Exchange store discount
                  </p>
                ) : (
                  withExchangeOffers.map(renderStoreCard)
                )}
              </div>
            </div>

            {/* ── COMPARTMENT 2: BANK OFFERS (Grouped + Clickable Banks) ── */}
            <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/50 bg-indigo-50/30 dark:bg-indigo-950/15 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200/60 dark:border-indigo-900/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-950 dark:text-white">
                      Bank Offers · {selectedModel.name}
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Same cashback grouped together — click banks to add/remove eligibility
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBankAddOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Bank Offer
                </button>
              </div>

              {/* Add Bank Offer with clickable banks */}
              {bankAddOpen && (
                <form
                  onSubmit={handleAddBankOffer}
                  className="rounded-2xl border border-indigo-300 dark:border-indigo-800 bg-white dark:bg-zinc-900 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                      Choose Eligible Banks &amp; Cashback for {selectedModel.name}
                    </span>
                    <button type="button" onClick={() => setBankAddOpen(false)} className="text-gray-400 hover:text-gray-700">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Clickable bank chips */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-gray-600 dark:text-gray-300">Eligible Banks:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {CARD_BANKS.map((bank) => {
                        const on = selectedBanks.includes(bank);
                        return (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => toggleBankChip(bank)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                              on
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {on && <Check className="h-3 w-3" />}
                            {bank}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={customBank}
                        onChange={(e) => setCustomBank(e.target.value)}
                        placeholder="Add another bank/partner…"
                        className={INPUT_CLS}
                      />
                      <button
                        type="button"
                        onClick={addCustomBank}
                        className="shrink-0 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={bankForm.offerType}
                      onChange={(e) => setBankForm({ ...bankForm, offerType: e.target.value })}
                      className={INPUT_CLS}
                    >
                      {BANK_OFFER_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <select
                      value={bankForm.emiType}
                      onChange={(e) => setBankForm({ ...bankForm, emiType: e.target.value as (typeof EMI_TYPES)[number] })}
                      className={INPUT_CLS}
                    >
                      {EMI_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={bankForm.amount}
                      onChange={(e) => setBankForm({ ...bankForm, amount: e.target.value })}
                      placeholder="Cashback Amount (₹)"
                      className={INPUT_CLS}
                    />
                    <input
                      type="number"
                      value={bankForm.percent}
                      onChange={(e) => setBankForm({ ...bankForm, percent: e.target.value })}
                      placeholder="or Cashback %"
                      className={INPUT_CLS}
                    />
                    <input
                      type="date"
                      value={bankForm.validFrom}
                      onChange={(e) => setBankForm({ ...bankForm, validFrom: e.target.value })}
                      className={INPUT_CLS}
                    />
                    <input
                      type="date"
                      value={bankForm.validUntil}
                      onChange={(e) => setBankForm({ ...bankForm, validUntil: e.target.value })}
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={bankForm.details}
                      onChange={(e) => setBankForm({ ...bankForm, details: e.target.value })}
                      placeholder="Details / loan scheme (optional)"
                      className={`${INPUT_CLS} sm:col-span-2`}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busyKey === 'add-bank'}
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      {busyKey === 'add-bank' && <Loader2 className="h-3 w-3 animate-spin" />}
                      Save for {selectedBanks.length} Bank(s)
                    </button>
                  </div>
                </form>
              )}

              {/* Grouped Bank Offer Cards */}
              {cardBankGroups.length === 0 ? (
                <p className="rounded-xl border border-dashed border-gray-200 dark:border-zinc-800 py-6 text-center text-[11px] text-gray-400">
                  No bank offers for {selectedModel.name} yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {cardBankGroups.map((group) => {
                    const isEd = editGroup?.key === group.key;
                    const valLabel = group.amount
                      ? formatInr(group.amount)
                      : group.percent
                      ? `${group.percent}%`
                      : 'See details';
                    const activeBanks = new Set(group.items.map((i) => i.data.bank));
                    const anyLive = group.items.some((i) => i.state === 'live');
                    return (
                      <div
                        key={group.key}
                        className="rounded-xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-extrabold text-gray-950 dark:text-white">
                                {group.offerType}
                              </span>
                              <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                                {valLabel} · {group.emiType}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  anyLive ? STATE_BADGE.live : STATE_BADGE[group.items[0].state]
                                }`}
                              >
                                {anyLive ? 'live' : group.items[0].state}
                              </span>
                            </div>
                            {!isEd && (
                              <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                                {group.details ? `${group.details} · ` : ''}
                                {group.validFrom ? formatDay(group.validFrom) : 'Any'} –{' '}
                                {group.validUntil ? formatDay(group.validUntil) : 'No end'}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {isEd ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveGroupEdit(group)}
                                  disabled={busyKey === group.key}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white"
                                >
                                  <Save className="h-3 w-3" /> Save All
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditGroup(null)}
                                  className="rounded-lg border border-gray-200 dark:border-zinc-700 px-2 py-1 text-[11px]"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={busyKey === group.key}
                                  onClick={() => toggleGroupStatus(group)}
                                  title="Toggle Active / Inactive for all banks in this offer"
                                  className="rounded-lg border border-gray-200 dark:border-zinc-700 p-1 text-gray-600 hover:text-emerald-600"
                                >
                                  <Power className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditGroup({
                                      key: group.key,
                                      amount: group.amount != null ? String(group.amount) : '',
                                      percent: group.percent != null ? String(group.percent) : '',
                                      details: group.details ?? '',
                                      validFrom: group.validFrom ?? '',
                                      validUntil: group.validUntil ?? '',
                                    })
                                  }
                                  title="Edit cashback & dates for all banks in this group"
                                  className="rounded-lg border border-gray-200 dark:border-zinc-700 p-1 text-gray-600 hover:text-blue-600"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {isEd && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="number"
                              value={editGroup.amount}
                              onChange={(e) => setEditGroup({ ...editGroup, amount: e.target.value })}
                              placeholder="Amount (₹)"
                              className={INPUT_CLS}
                            />
                            <input
                              type="number"
                              value={editGroup.percent}
                              onChange={(e) => setEditGroup({ ...editGroup, percent: e.target.value })}
                              placeholder="Percent (%)"
                              className={INPUT_CLS}
                            />
                            <input
                              type="date"
                              value={editGroup.validFrom}
                              onChange={(e) => setEditGroup({ ...editGroup, validFrom: e.target.value })}
                              className={INPUT_CLS}
                            />
                            <input
                              type="date"
                              value={editGroup.validUntil}
                              onChange={(e) => setEditGroup({ ...editGroup, validUntil: e.target.value })}
                              className={INPUT_CLS}
                            />
                            <input
                              type="text"
                              value={editGroup.details}
                              onChange={(e) => setEditGroup({ ...editGroup, details: e.target.value })}
                              placeholder="Details / scheme"
                              className={`${INPUT_CLS} sm:col-span-2`}
                            />
                          </div>
                        )}

                        {/* Clickable eligible bank chips */}
                        <div className="flex flex-wrap items-center gap-1 pt-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mr-1">
                            Banks:
                          </span>
                          {Array.from(new Set([...Array.from(activeBanks), ...CARD_BANKS])).map((bank) => {
                            const on = activeBanks.has(bank);
                            const chipBusy = busyKey === `${group.key}-${bank}`;
                            return (
                              <button
                                key={bank}
                                type="button"
                                disabled={chipBusy}
                                onClick={() => toggleBankInGroup(group, bank)}
                                title={on ? `Click to remove ${bank}` : `Click to add ${bank}`}
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition ${
                                  on
                                    ? 'border-indigo-500 bg-indigo-600 text-white hover:bg-indigo-700'
                                    : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-500 dark:text-gray-400 hover:border-indigo-300'
                                } disabled:opacity-50`}
                              >
                                {on && <Check className="h-2.5 w-2.5" />}
                                {bank}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── COMPARTMENT 3: LOAN SCHEME (Separate Compartment) ── */}
            <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/30 dark:bg-amber-950/15 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/60 dark:border-amber-900/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-950 dark:text-white">
                      Loan Scheme · {selectedModel.name}
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Finance partners &amp; scheme codes separated from bank cashback
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLoanAddOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Loan Scheme
                </button>
              </div>

              {loanAddOpen && (
                <form
                  onSubmit={handleAddLoanScheme}
                  className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-zinc-900 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                      Add Loan Scheme for {selectedModel.name}
                    </span>
                    <button type="button" onClick={() => setLoanAddOpen(false)} className="text-gray-400 hover:text-gray-700">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-gray-600 dark:text-gray-300">Finance Partners:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {LOAN_PARTNERS.map((partner) => {
                        const on = selectedLoanPartners.includes(partner);
                        return (
                          <button
                            key={partner}
                            type="button"
                            onClick={() => toggleLoanPartnerChip(partner)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                              on
                                ? 'border-amber-600 bg-amber-600 text-white'
                                : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {on && <Check className="h-3 w-3" />}
                            {partner}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={customLoanPartner}
                        onChange={(e) => setCustomLoanPartner(e.target.value)}
                        placeholder="Add another partner…"
                        className={INPUT_CLS}
                      />
                      <button
                        type="button"
                        onClick={addCustomLoanPartner}
                        className="shrink-0 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={loanForm.details}
                      onChange={(e) => setLoanForm({ ...loanForm, details: e.target.value })}
                      placeholder="Scheme codes (e.g. 0%-0-9; 20%-0-12)"
                      className={`${INPUT_CLS} sm:col-span-2`}
                    />
                    <input
                      type="date"
                      value={loanForm.validFrom}
                      onChange={(e) => setLoanForm({ ...loanForm, validFrom: e.target.value })}
                      className={INPUT_CLS}
                    />
                    <input
                      type="date"
                      value={loanForm.validUntil}
                      onChange={(e) => setLoanForm({ ...loanForm, validUntil: e.target.value })}
                      className={INPUT_CLS}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busyKey === 'add-loan'}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      {busyKey === 'add-loan' && <Loader2 className="h-3 w-3 animate-spin" />}
                      Save for {selectedLoanPartners.length} Partner(s)
                    </button>
                  </div>
                </form>
              )}

              {loanGroups.length === 0 ? (
                <p className="rounded-xl border border-dashed border-gray-200 dark:border-zinc-800 py-6 text-center text-[11px] text-gray-400">
                  No loan schemes for {selectedModel.name} yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {loanGroups.map((group) => {
                    const isEd = editGroup?.key === group.key;
                    const activePartners = new Set(group.items.map((i) => i.data.bank));
                    const anyLive = group.items.some((i) => i.state === 'live');
                    return (
                      <div
                        key={group.key}
                        className="rounded-xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-extrabold text-gray-950 dark:text-white">
                                Loan Scheme
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  anyLive ? STATE_BADGE.live : STATE_BADGE[group.items[0].state]
                                }`}
                              >
                                {anyLive ? 'live' : group.items[0].state}
                              </span>
                            </div>
                            {!isEd && (
                              <p className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-300">
                                <strong>{group.details || 'See details'}</strong> ·{' '}
                                {group.validFrom ? formatDay(group.validFrom) : 'Any'} –{' '}
                                {group.validUntil ? formatDay(group.validUntil) : 'No end'}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {isEd ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveGroupEdit(group)}
                                  disabled={busyKey === group.key}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white"
                                >
                                  <Save className="h-3 w-3" /> Save All
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditGroup(null)}
                                  className="rounded-lg border border-gray-200 dark:border-zinc-700 px-2 py-1 text-[11px]"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={busyKey === group.key}
                                  onClick={() => toggleGroupStatus(group)}
                                  title="Toggle Active / Inactive for all partners"
                                  className="rounded-lg border border-gray-200 dark:border-zinc-700 p-1 text-gray-600 hover:text-emerald-600"
                                >
                                  <Power className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditGroup({
                                      key: group.key,
                                      amount: group.amount != null ? String(group.amount) : '',
                                      percent: group.percent != null ? String(group.percent) : '',
                                      details: group.details ?? '',
                                      validFrom: group.validFrom ?? '',
                                      validUntil: group.validUntil ?? '',
                                    })
                                  }
                                  title="Edit scheme & dates for all partners"
                                  className="rounded-lg border border-gray-200 dark:border-zinc-700 p-1 text-gray-600 hover:text-blue-600"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {isEd && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={editGroup.details}
                              onChange={(e) => setEditGroup({ ...editGroup, details: e.target.value })}
                              placeholder="Scheme codes"
                              className={`${INPUT_CLS} sm:col-span-2`}
                            />
                            <input
                              type="date"
                              value={editGroup.validFrom}
                              onChange={(e) => setEditGroup({ ...editGroup, validFrom: e.target.value })}
                              className={INPUT_CLS}
                            />
                            <input
                              type="date"
                              value={editGroup.validUntil}
                              onChange={(e) => setEditGroup({ ...editGroup, validUntil: e.target.value })}
                              className={INPUT_CLS}
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-1 pt-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mr-1">
                            Partners:
                          </span>
                          {Array.from(new Set([...Array.from(activePartners), ...LOAN_PARTNERS])).map((partner) => {
                            const on = activePartners.has(partner);
                            const chipBusy = busyKey === `${group.key}-${partner}`;
                            return (
                              <button
                                key={partner}
                                type="button"
                                disabled={chipBusy}
                                onClick={() => toggleBankInGroup(group, partner)}
                                title={on ? `Click to remove ${partner}` : `Click to add ${partner}`}
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition ${
                                  on
                                    ? 'border-amber-500 bg-amber-600 text-white hover:bg-amber-700'
                                    : 'border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-500 dark:text-gray-400 hover:border-amber-300'
                                } disabled:opacity-50`}
                              >
                                {on && <Check className="h-2.5 w-2.5" />}
                                {partner}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
