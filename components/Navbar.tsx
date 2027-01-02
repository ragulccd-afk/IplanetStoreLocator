'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Settings, LogOut, Home, Calculator, ExternalLink, PhoneCall } from 'lucide-react';
import { CalculatorModal } from '@/components/CalculatorModal';
import { ThemeToggle } from '@/components/ThemeToggle';
import { PalettePicker } from '@/components/PalettePicker';
import { BrandRibbon } from '@/components/BrandMark';
import { useMcubeActive } from '@/components/McubeDialerHost';
import { resetCurrentUser, useCurrentUser } from '@/lib/useCurrentUser';

const QUICK_LINKS: { label: string; href: string; internal?: boolean }[] = [
  { label: 'AC+ & MS Office', href: '/ac-plus', internal: true },
  { label: 'Stock', href: '/analytics-stock', internal: true },
  { label: 'CRM', href: '/crm', internal: true },
  { label: 'Exchange Value', href: '/exchange-value', internal: true },
  { label: 'iPlanet.One', href: 'https://iplanet.one/' },
  { label: 'Apple.In', href: 'https://www.apple.com/in/?cid-oas-in-domains-apple.in/' },
  { label: 'GSX', href: 'https://idmsa.apple.com/IDMSWebAuth/signin?appIdKey=56d0803270308d5042fac8647e21e41e5028903d62a009366450bb6b52a32bf3&rv=1&relayState=Lw==&language=GB-EN-' },
];

const BAR_BTN =
  'inline-flex items-center justify-center gap-1.5 h-8 px-2.5 text-xs font-semibold text-blue-900 dark:text-blue-100 hover:text-blue-700 dark:hover:text-white bg-blue-50/90 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-xl border border-blue-200/80 dark:border-blue-800/60 transition-all duration-150 whitespace-nowrap shadow-xs';

const SEG_BTN =
  'inline-flex items-center justify-center gap-1 h-7 px-2.5 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap';

export const Navbar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const mcubeActive = useMcubeActive();
  const [scrolled, setScrolled] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const { user } = useCurrentUser();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await fetch('/api/logout', { method: 'POST' });
    resetCurrentUser();
    router.push('/login');
    router.refresh();
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-pal-bar-dark/90 backdrop-blur-xl border-b border-black/8 dark:border-white/10 shadow-sm'
          : 'bg-white/70 dark:bg-pal-bar-dark/70 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 2xl:px-12 min-h-16 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-3 gap-y-2">
        {/* Brand */}
        <Link href="/locator" className="self-stretch -my-2 flex items-center gap-2.5 group shrink-0">
          <BrandRibbon interactive />
          <div className="flex flex-col leading-none">
            <span className="text-[16px] font-extrabold tracking-tight text-gray-950 dark:text-white">
              iPlanet
            </span>
            <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 tracking-wider uppercase">
              CEC Connect
            </span>
            <span className="mt-0.5 text-[10px] font-medium leading-tight text-gray-500 dark:text-gray-400 hidden sm:block">
              One click, everything connected
            </span>
          </div>
        </Link>

        {/* Center: segmented quick links pill bar */}
        <nav
          aria-label="Quick links"
          className="order-last xl:order-none flex w-full xl:w-auto items-center gap-1 overflow-x-auto rounded-xl border border-blue-200/80 dark:border-blue-800/50 bg-gradient-to-r from-blue-50/90 via-indigo-50/85 to-sky-50/90 dark:from-blue-950/50 dark:via-indigo-950/45 dark:to-sky-950/50 p-1 shadow-xs"
        >
          {QUICK_LINKS.map((l) => {
            const active = l.internal && pathname === l.href;
            return l.internal ? (
              <Link
                key={l.label}
                href={l.href}
                className={`${SEG_BTN} ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-blue-900/50 hover:text-blue-700 dark:hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ) : (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${SEG_BTN} text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-blue-900/50 hover:text-blue-700 dark:hover:text-white`}
              >
                {l.label}
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            );
          })}
        </nav>

        {/* Right: action buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {(user?.role === 'ADMIN' || user?.role === 'SALES') && mcubeActive && pathname !== '/mcube-dialer' && (
            <Link
              href="/mcube-dialer"
              title="Go to Mcube Dialer"
              className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all duration-150 whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Go to Dialer</span>
            </Link>
          )}

          <button type="button" onClick={() => setCalcOpen(true)} className={BAR_BTN} aria-haspopup="dialog" aria-label="Calculator" title="Calculator">
            <Calculator className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Calculator</span>
          </button>

          <Link href="/" className={BAR_BTN} title="Home">
            <Home className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Home</span>
          </Link>

          {user?.role === 'ADMIN' && (
            <Link href="/admin" className={BAR_BTN} title="Admin">
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Admin</span>
            </Link>
          )}

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            title="Logout"
            className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:text-rose-800 dark:hover:text-white bg-rose-50/90 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-xl border border-rose-200/80 dark:border-rose-800/50 transition-all duration-150 disabled:opacity-50 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Logout</span>
          </button>

          <PalettePicker />
          <ThemeToggle />
        </div>
      </div>
      {calcOpen && <CalculatorModal onClose={() => setCalcOpen(false)} />}
    </header>
  );
};
