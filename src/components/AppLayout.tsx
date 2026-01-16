'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Bell, LogOut, Triangle, PlusCircle } from 'lucide-react';
import BottomNav from './BottomNav';
import { Button } from './ui/button';
import { useUser } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { signOutUser } from '@/firebase/auth/service';
import { cn } from '@/lib/utils';
import Chatbot from './Chatbot';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/calendar', label: 'Calendar' },
  { href: '/my-events', label: 'My Events' },
];

const AppHeader = () => {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await signOutUser();
    router.push('/');
  };
  
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Triangle className="h-6 w-6 text-foreground" />
          <span className="text-2xl font-bold font-headline text-primary">
            NextFest
          </span>
        </Link>
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'transition-colors hover:text-primary',
                pathname === item.href ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
           {user && user.profile?.role === 'Club Execom' && (
             <Link
              href="/post-event"
              className={cn(
                'transition-colors hover:text-primary flex items-center',
                pathname === "/post-event" ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Event
            </Link>
          )}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-2 sm:space-x-4">
          <button className="p-2 rounded-full hover:bg-accent/50 transition-colors">
            <Search className="h-5 w-5" />
            <span className="sr-only">Search</span>
          </button>
          <Link href="/notifications" className="p-2 rounded-full hover:bg-accent/50 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Notifications</span>
          </Link>
          {loading ? (
            <div className="h-8 w-16 rounded-md bg-muted animate-pulse" />
          ) : user ? (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                    <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link href="/login">Login</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
};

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
      <Chatbot />
    </div>
  );
}
