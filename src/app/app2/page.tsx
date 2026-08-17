// app/app2/page.tsx
import Link from 'next/link';
import { Suspense } from 'react';
import MarketDashboard from './components/MarketDashboard';
import { ArrowRight } from 'lucide-react'; // 可选图标

async function getMarketStats() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_JAVA_API}/api/app2/stats`, {
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function App2Page() {
  const stats = await getMarketStats();

  return (
    <div className="container mx-auto p-6">
      {/* 头部操作区：添加 What-if 按钮 */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Property Market Analysis</h1>
        <Link
          href="/app2/what-if"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
        >
          <span>Try What-If Analysis</span>
          <ArrowRight size={18} />
        </Link>
      </div>
      <br/>
      <Suspense fallback={<div className="h-96 w-full bg-gray-200 animate-pulse rounded-lg" />}>
        <MarketDashboard initialStats={stats} />
      </Suspense>
    </div>
  );
}