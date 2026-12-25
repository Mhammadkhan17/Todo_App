'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/AppButton';

export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, loginAsGuest } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/dashboard');
    }
  }, [authLoading, user, router]);

  // Show a loader while checking authentication to prevent hydration mismatch
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  // If not authenticated after loading, show landing page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
        {/* Accent stripe */}
        <div className="absolute top-0 left-0 right-0 h-px bg-emerald-600"></div>

        <main className="max-w-2xl mx-auto px-6 py-20">
          {/* Brand Hero */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-extrabold tracking-tighter text-white mb-4">
              TodoFlow
              <span className="text-emerald-500">.</span>
            </h1>
            <p className="text-lg text-stone-400 max-w-xl mx-auto">
              Plan, track, and complete tasks from anywhere — no installation required.
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-4 mb-16">
            {/* Sign In */}
            <a
              href="/auth/login"
              className="relative inline-flex items-center gap-2 py-3 px-6 font-medium text-sm rounded-lg border border-stone-600 text-stone-300 hover:bg-stone-800 transition-colors"
            >
              Sign In
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </a>

            {/* Create Account */}
            <a
              href="/auth/register"
              className="relative inline-flex items-center gap-2 py-3 px-6 font-medium text-sm rounded-lg border border-emerald-500 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors"
            >
              Create Account
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                <line x1="9" y1="9" x2="9.01" y2="9"></line>
                <line x1="15" y1="9" x2="15.01" y2="9"></line>
              </svg>
            </a>
          </div>

          {/* Guest Mode */}
          <Button
            onClick={loginAsGuest}
            className="w-full py-4 font-bold text-lg rounded-[4px] border-none transition-all duration-300 bg-emerald-600 hover:bg-emerald-500 text-[#0a0a0a] shadow-[0_0_30px_rgba(16,185,129,0.2)]"
          >
            Guest Mode
          </Button>

          {/* Footer */}
          <div className="mt-12 text-center">
            <p className="text-xs text-stone-500 uppercase tracking-wider">
              © 2026 Kinetic Productivity Labs
            </p>
          </div>
        </main>
      </div>
    );
  }

  // If authentication has been checked but we're still on this page (shouldn't happen),
  // we return null to avoid hydration issues
  return null;
}
