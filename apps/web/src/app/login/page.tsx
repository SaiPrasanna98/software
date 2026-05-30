'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { useRedirectIfAuthed } from '@/components/auth-redirect';
import { Button, Input, Card } from '@/components/ui';
import { api, setTokens, getApiErrorMessage } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  useRedirectIfAuthed();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loginWith = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await api<{ accessToken: string; refreshToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      setTokens(res.accessToken, res.refreshToken);
      router.replace('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await loginWith(email, password);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-md mx-auto px-4 py-16">
        <Card>
          <h1 className="text-2xl font-bold mb-2">Welcome back</h1>
          <p className="text-muted text-sm mb-6">Sign in to your AI Company OS account</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Password</label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          <p className="text-sm text-muted mt-4 text-center">
            <Link href="/dashboard" className="text-primary hover:underline">Continue without signing in</Link>
          </p>
          <p className="text-sm text-muted mt-4 text-center">
            No account?{' '}
            <Link href="/register" className="text-primary hover:underline">Register</Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
