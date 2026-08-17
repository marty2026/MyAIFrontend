// app/app2/what-if/page.tsx
import { Suspense } from 'react';
import WhatIfTool from './components/WhatIfTool';

export default function WhatIfPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">What-If Analysis</h1>
      <p className="text-gray-600 mb-6">
        Adjust property features to see estimated prices. Compare multiple scenarios side-by-side.
      </p>
      <Suspense fallback={<div className="h-96 w-full bg-gray-200 animate-pulse rounded-lg" />}>
        <WhatIfTool />
      </Suspense>
    </div>
  );
}