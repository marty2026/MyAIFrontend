import { redirect } from 'next/navigation';

export default function HomePage() {
  // 重定向到 Property Estimator 应用
  redirect('/app1');
}