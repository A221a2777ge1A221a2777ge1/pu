'use client';

import Link from 'next/link';
import { Award, LogOut, User as UserIcon, Crown } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getAuth, signOut } from 'firebase/auth';
import { SignInDialog } from '../auth/sign-in-dialog';
import { useState } from 'react';

export function Header() {
  const { user, userData, isSuperAdmin } = useAuth();
  const [isSignInOpen, setSignInOpen] = useState(false);

  const handleSignOut = async () => {
    const auth = getAuth();
    await signOut(auth);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex items-center">
            <Link href="/" className="flex items-center gap-2 font-bold font-headline">
              <Award className="h-6 w-6 text-primary" />
              <span className="text-lg">TonRally</span>
            </Link>
          </div>
          <nav className="flex items-center gap-4 text-sm lg:gap-6 flex-1">
            <Link
              href="/leaderboard"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Leaderboard
            </Link>
            {isSuperAdmin && (
               <Link
                href="/admin"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Admin
              </Link>
            )}
          </nav>
          <div className="flex items-center justify-end">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? ''} />
                      <AvatarFallback>
                        {user.displayName?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{userData?.displayName}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {userData?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <UserIcon className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                   {isSuperAdmin && (
                    <DropdownMenuItem asChild>
                       <Link href="/admin">
                         <Crown className="mr-2 h-4 w-4" />
                        <span>Admin Panel</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => setSignInOpen(true)}>Sign In</Button>
            )}
          </div>
        </div>
      </header>
      <SignInDialog open={isSignInOpen} onOpenChange={setSignInOpen} />
    </>
  );
}
