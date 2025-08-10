"use client"

import { useEffect, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Package2, Loader2 } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc'; // For Google icon

export default function CustomerLoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'authenticated') {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signIn('google', { redirect: false, callbackUrl });
      if (result?.error) {
        setError(result.error);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg text-muted-foreground ml-4">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link href="/" className="flex items-center justify-center gap-2 font-semibold mb-4">
            <Package2 className="h-8 w-8" />
            <span className="text-3xl font-bold">Moto Parts Shop</span>
          </Link>
          <CardTitle className="text-2xl">Customer Login</CardTitle>
          <CardDescription>Sign in to proceed with your order.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <Button
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-2"
              variant="outline"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <FcGoogle className="h-5 w-5" />
                  Sign in with Google
                </>
              )}
            </Button>
            {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}
            <p className="text-center text-sm text-muted-foreground mt-4">
              Don't want to log in? <Link href="/" className="underline">Continue browsing</Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
