'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Users, Package, ShoppingCart, Menu, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/', label: 'Pending Requests', icon: Home },
  { href: '/student-db', label: 'Student DB', icon: Users },
  { href: '/component-db', label: 'Component DB', icon: Package },
  { href: '/purchase-details', label: 'Purchase Details', icon: ShoppingCart },
];

function NavContent() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = () => {
    localStorage.removeItem('isAdminAuthenticated');
    router.push('/login');
  };

  return (
    <div className="flex h-full flex-col justify-between">
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <Button
            key={item.href}
            variant={
              (item.href === '/' && pathname === '/') ||
              (item.href !== '/' && pathname.startsWith(item.href))
                ? 'secondary'
                : 'ghost'
            }
            asChild
            className="justify-start gap-2 text-base"
          >
            <Link href={item.href}>
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          </Button>
        ))}
      </nav>
      <div className="mb-4">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-base"
          onClick={handleSignOut}
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAdminAuthenticated') === 'true';
    if (!isAuthenticated && pathname !== '/login') {
      router.push('/login');
    } else {
      setIsLoading(false);
    }
  }, [router, pathname]);

  if (pathname === '/login') {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-primary text-lg"
            >
              RHISC Lab
            </Link>
          </div>
          <div className="flex-1 p-4">
            <NavContent />
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-4">
              <div className="mb-4 flex h-14 items-center">
                <Link
                  href="/"
                  className="flex items-center gap-2 text-lg font-bold text-primary"
                >
                  RHISC Lab
                </Link>
              </div>
              <NavContent />
            </SheetContent>
          </Sheet>
          {/* Top-right corner is empty as per request */}
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
