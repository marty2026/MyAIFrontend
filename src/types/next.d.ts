declare module 'next/link' {
  import { ComponentType, RefAttributes } from 'react';
  
  interface LinkProps extends RefAttributes<HTMLAnchorElement> {
    href: string;
    replace?: boolean;
    scroll?: boolean;
    shallow?: boolean;
    passHref?: boolean;
    prefetch?: boolean;
    locale?: string | false;
    legacyBehavior?: boolean;
    className?: string;
    children?: React.ReactNode;
  }
  
  const Link: ComponentType<LinkProps>;
  export default Link;
}

declare module 'next/navigation' {
  export function usePathname(): string;
  export function useRouter(): {
    push: (href: string, options?: { scroll?: boolean; shallow?: boolean }) => void;
    replace: (href: string, options?: { scroll?: boolean; shallow?: boolean }) => void;
    back: () => void;
    forward: () => void;
    refresh: () => void;
  };
  export function useParams(): Record<string, string | string[]>;
  export function redirect(href: string, type?: 'replace' | 'push'): never;
  export function notFound(): never;
}