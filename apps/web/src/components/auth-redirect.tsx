'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/api';

/** Sends logged-in users to the dashboard (e.g. from / or /login). */
export function useRedirectIfAuthed(redirectTo = '/dashboard') {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace(redirectTo);
    }
  }, [router, redirectTo]);
}
