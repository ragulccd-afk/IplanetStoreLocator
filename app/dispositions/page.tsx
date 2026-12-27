'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { DispositionsPanel } from '@/components/DispositionsPanel';

export default function DispositionsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-pal-page dark:bg-pal-page-dark text-pal-ink dark:text-pal-page">
      <Navbar />
      <main className="relative z-[1] flex-1 w-full px-4 sm:px-6 lg:px-8 2xl:px-12 py-6 space-y-4">
        <div>
          <Link
            href="/billing-notes"
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-blue-50 hover:text-blue-600 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Billing Notes
          </Link>
        </div>
        <DispositionsPanel />
      </main>
    </div>
  );
}
