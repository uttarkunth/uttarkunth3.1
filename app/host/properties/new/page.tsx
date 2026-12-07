import React, { Suspense } from 'react';
import { ListingWizardShell } from '@/components/host/listing-wizard/listing-wizard-shell';

export const metadata = {
  title: 'Uttarkunth Property Studio — Create & List Your Property',
  description:
    'Create your property profile, introduce your accommodation and prepare to welcome guests through Uttarkunth.',
};

export default function HostNewPropertyApplicationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F0E6] flex items-center justify-center p-6 text-sm text-[#263D32] font-medium">
          Loading Uttarkunth Property Studio...
        </div>
      }
    >
      <ListingWizardShell />
    </Suspense>
  );
}
