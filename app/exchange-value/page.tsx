'use client';

import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { EmbeddedPortal } from '@/components/EmbeddedPortal';

export default function ExchangeValuePage() {
  return (
    <EmbeddedPortal
      title="Exchange Value"
      subtitle="maplemacbookbuybackvalues.netlify.app · Enter site password to view buyback values"
      url="https://maplemacbookbuybackvalues.netlify.app/"
      icon={<ArrowLeftRight className="h-4 w-4" />}
    />
  );
}
