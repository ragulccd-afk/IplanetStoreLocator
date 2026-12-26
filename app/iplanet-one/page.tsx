'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { EmbeddedPortal } from '@/components/EmbeddedPortal';

export default function IplanetOnePage() {
  return (
    <EmbeddedPortal
      title="iPlanet.One"
      subtitle="iplanet.one · Official iPlanet Website"
      url="https://iplanet.one/"
      icon={<Globe className="h-4 w-4" />}
      iconTintClass="bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400"
      blockedReason="iplanet.one cannot be embedded inside an iframe because the server sends the security headers X-Frame-Options: DENY and Content-Security-Policy: frame-ancestors 'none'. Browser security blocks framing websites with these headers."
    />
  );
}
