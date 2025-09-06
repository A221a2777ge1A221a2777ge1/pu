'use client';

import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { SignInDialog } from './auth/sign-in-dialog';
import { useState } from 'react';

interface ProtectedPageProps {
  children: React.ReactNode;
  requiredRole?: 'super_admin';
}

export function ProtectedPage({ children, requiredRole }: ProtectedPageProps) {
  const { user, loading, isSuperAdmin } = useAuth();
  const [isSignInOpen, setSignInOpen] = useState(true);


  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
       <div className="flex justify-center items-center py-20">
        <Card className="w-full max-w-md text-center">
            <CardHeader>
                <CardTitle>Authentication Required</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="mb-4 text-muted-foreground">Please sign in to access this page.</p>
                <Button onClick={() => setSignInOpen(true)}>Sign In</Button>
            </CardContent>
        </Card>
       </div>
       <SignInDialog open={isSignInOpen} onOpenChange={setSignInOpen} />
      </>
    );
  }

  if (requiredRole === 'super_admin' && !isSuperAdmin) {
    return (
        <div className="flex justify-center items-center py-20">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle>Access Denied</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="mb-4 text-muted-foreground">You do not have permission to view this page.</p>
                    <Button variant="outline" asChild>
                        <a href="/">Go to Homepage</a>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
  }

  return <>{children}</>;
}
