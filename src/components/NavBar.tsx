'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NavBar = () => {
  const pathname = usePathname();

  // 定义导航项
  const navItems = [
    { name: 'Property Estimator', href: '/app1' },
    { name: 'Market Analysis', href: '/app2' },
  ];

  return (
    <nav style={{ background: 'linear-gradient(to right, #111827, #1f2937)', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(to right, #60a5fa, #93c5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: 'system-ui, sans-serif', letterSpacing: '-0.5px' }}>Real Estate Portal</div>
          <div style={{ display: 'flex', gap: '48px' }}>
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                >
                  <span style={{ padding: '12px 24px', fontSize: '18px', borderRadius: '8px', fontWeight: '500', transition: 'all 0.2s' }}>
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
      </div>
    </nav>
  );
};

export default NavBar;