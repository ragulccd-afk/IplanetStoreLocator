'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { EmbeddedPortal } from '@/components/EmbeddedPortal';

export default function AppleInPage() {
  return (
    <EmbeddedPortal
      title="Apple.In"
      subtitle="www.apple.com/in · Apple India Website"
      url="https://www.apple.com/in/?cid-oas-in-domains-apple.in/"
      icon={<Globe className="h-4 w-4" />}
      iconTintClass="bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
      blockedReason="www.apple.com/in cannot be embedded inside an iframe because Apple's server sends the security header X-Frame-Options: SAMEORIGIN. Browser security blocks framing cross-origin sites with this header."
    />
  );
}
