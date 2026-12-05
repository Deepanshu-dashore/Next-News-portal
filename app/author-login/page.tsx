'use client';

import { useState, Suspense, useEffect } from 'react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import apiClient from '@/src/lib/axios';

function LoginForm() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerRole, setRegisterRole] = useState<'reader' | 'author'>('reader');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login, user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';

  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === 'reader') {
        router.push('/');
      } else {
        router.push(redirectTo);
      }
    }
  }, [user, authLoading, router, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await apiClient.post('/user', {
          name: name.trim(),
          email: email.trim(),
          password,
          role: registerRole,
        });
        setSuccessMsg('Account created successfully! Signing you in...');
        await login(email.trim(), password);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message || err?.message || 'Authentication failed. Please check your details.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-10">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/Authorloginbg.png"
          alt="Khandwa News Portal Background"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/55" />
      </div>

      {/* Background Pattern */}
      <div
        style={{ backgroundImage: `url('/design.svg')` }}
        className="absolute inset-0 opacity-10 z-10"
        aria-hidden="true"
      />

      {/* Login / Register Card */}
      <div className="relative z-20 w-full max-w-lg px-4">
        <div className="bg-white border border-gray-200 rounded-3xl shadow-2xl overflow-hidden">
          {/* Card Header */}
          <div className="p-8 py-6 flex items-center gap-4 border-b border-gray-200 bg-gray-50/70">
            <div className="h-14 w-14 rounded-xl bg-red-600 text-white font-black text-xl flex items-center justify-center shrink-0 shadow">
              KN
            </div>
            <div className="text-left w-full border-l-2 pl-4 border-red-500">
              <p className="text-[11px] font-black uppercase tracking-widest text-red-600">
                Khandwa News Portal
              </p>
              <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">
                {mode === 'login' ? 'Newsroom & Reader Login' : 'Create Account'}
              </h1>
              <p className="text-xs text-gray-600 mt-0.5">
                Journalists, Editors, Admins &amp; Readers
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 border-b border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
              className={`py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-red-600 border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
              className={`py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-red-600 border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Register (Reader / Journalist)
            </button>
          </div>

          {/* Card Body */}
          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-300 rounded-xl flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            {successMsg && (
              <div className="mb-6 p-4 bg-green-50 border border-green-300 rounded-xl text-sm text-green-800 font-medium">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="name" className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-500/30 outline-none transition-all text-gray-900"
                      placeholder="Your full name"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label htmlFor="role" className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                      Account Type
                    </label>
                    <select
                      id="role"
                      value={registerRole}
                      onChange={(e) => setRegisterRole(e.target.value as 'reader' | 'author')}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-red-500 outline-none text-gray-900 text-sm font-medium"
                      disabled={isLoading}
                    >
                      <option value="reader">Reader (Comment &amp; Engage on News)</option>
                      <option value="author">Journalist / Reporter (Submit News Articles)</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-500/30 outline-none transition-all text-gray-900 placeholder-gray-400"
                  placeholder="journalist@khandwanews.in"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 pr-12 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-500/30 outline-none transition-all text-gray-900 placeholder-gray-400"
                    placeholder="Enter your password"
                    required
                    minLength={6}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 cursor-pointer px-4 bg-linear-to-r from-red-600 to-red-700 text-white font-bold uppercase tracking-wider rounded-xl hover:shadow-xl hover:shadow-red-500/40 transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 border-t border-gray-200 pt-5 text-center">
              <Link
                href="/"
                className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors inline-flex items-center gap-1 group"
              >
                <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Khandwa News Portal
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-white text-xs mt-5 font-medium drop-shadow-lg">
          Khandwa News Portal • Role-Based Access (Journalist, Editor, Admin &amp; Reader)
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
