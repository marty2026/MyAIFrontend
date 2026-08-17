// app/app1/page.tsx
import { Suspense } from 'react';
import EstimateForm from './components/EstimateForm';
import { Skeleton } from '@/components/ui/skeleton';

// 服务端获取初始历史（可选）
async function getInitialHistory() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/history`, { cache: 'no-store' });
  return await res.json();
}

export default async function App1Page() {
  const history = await getInitialHistory();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Property Value Estimator</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <EstimateForm initialHistory={history} />
      </Suspense>
    </div>
  );
}