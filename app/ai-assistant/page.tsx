'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { EmbeddedPortal } from '@/components/EmbeddedPortal';

export default function AiAssistantPage() {
  return (
    <EmbeddedPortal
      title="CEC Connect AI Assistant"
      subtitle="chatgpt.com · External AI Assistant"
      url="https://chatgpt.com/"
      icon={<Sparkles className="h-4 w-4" />}
      iconTintClass="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
      blockedReason="chatgpt.com cannot be embedded inside an iframe because OpenAI sends the security header Content-Security-Policy: frame-ancestors 'self'. Browser security blocks framing cross-origin sites with this header."
    />
  );
}
