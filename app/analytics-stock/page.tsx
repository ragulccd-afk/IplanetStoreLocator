'use client';

import React from 'react';
import { Package } from 'lucide-react';
import { EmbeddedPortal } from '@/components/EmbeddedPortal';

export default function AnalyticsStockPage() {
  return (
    <EmbeddedPortal
      title="Stock"
      subtitle="analytics.consolidated.one · Sign in with your analytics credentials"
      url="https://analytics.consolidated.one/"
      icon={<Package className="h-4 w-4" />}
    />
  );
}
