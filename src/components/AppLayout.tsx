'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Bell } from 'lucide-react';
import BottomNav from './BottomNav';
import { Button } from './ui/button';

const AppHeader = () => (
  <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
    <div className="container flex h-16 items-center">
      <Link href="/" className="mr-6 flex items-center space-x-2">
        <span className="text-2xl font-bold font-headline text-primary">
          CampusPulse
        </span>
      </Link>
      <div className="flex flex-1 items-center justify-end space-x-2 sm:space-x-4">
        <button className="p-2 rounded-full hover:bg-accent/50 transition-colors">
          <Search className="h-5 w-5" />
          <span className="sr-only">Search</span>
        </button>
        <Link href="/notifications" className="p-2 rounded-full hover:bg-accent/50 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="sr-only">Notifications</span>
        </Link>
         <Button asChild variant="outline" size="sm">
            <Link href="/login">Login</Link>
        </Button>
      </div>
    </div>
  </header>
);

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const noLayoutPages = ['/login', '/signup'];
  const showLayout = !noLayoutPages.includes(pathname);

  if (!showLayout) {
    return <>{children}</>;
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <BottomNav />
    </div>
  );
}
