'use client';

import React from 'react';
import { Navbar } from '@/components/Navbar';
import { LocatorWorkspace } from '@/components/LocatorWorkspace';

export default function LocatorPage() {
  return (
    <div className="locator-bg-shell min-h-screen flex flex-col bg-gradient-to-br from-[#dce6f4] via-[#e9eff8] to-[#dbe5f2] dark:bg-none dark:bg-pal-page-dark text-pal-ink dark:text-pal-page transition-colors duration-200">
      <Navbar />
      <main className="relative z-[2] flex-1 w-full px-4 sm:px-6 lg:px-8 2xl:px-12 py-6">
        <LocatorWorkspace />
      </main>
    </div>
  );
}
