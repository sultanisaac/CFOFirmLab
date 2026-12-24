'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { FunnelStepper } from '../components/FunnelStepper';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { apiRequest, setAuthToken } from '../lib/api';
import type { ClientProfile } from '../types';

export const PortalLoginPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; client: ClientProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAuthToken(res.token);
      router.push('/portal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await apiRequest<{ token: string; client: ClientProfile }>('/api/auth/demo', {
        method: 'POST',
      });
      setAuthToken(res.token);
      router.push('/portal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to launch demo workspace.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <SiteHeader />
      <FunnelStepper currentStep={4} />

      <main className="flex-1 py-12 md:py-16">
        <div className="max-w-[980px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left: Client Portal Sign-In Form */}
          <div className="lg:col-span-7 card-elevated p-7 sm:p-9">
            <div className="mb-6">
              <BrandMark size="sm" />
              <h1 className="mt-4 font-heading text-[30px] font-bold text-[#2E434D] leading-tight">
                Sign In to Your <span className="text-[#DB261E]">Client Portal</span>
              </h1>
              <p className="mt-1.5 text-[15px] text-[#4B5660]">
                Access live financial KPIs, Day-5 monthly reports, CSV exports, your encrypted
                Document Vault, and direct CPA/CFO messaging.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-4 py-3 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter your portal password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-4 py-3 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                />
              </div>

              {error && (
                <div className="rounded-[12px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3.5 flex items-center gap-2 text-[13.5px] font-semibold text-[#DB261E]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-pill btn-section-primary w-full justify-center py-3.5 disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                {loading ? 'Signing In…' : 'Sign In to Client Portal'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#F1F3F5] flex flex-wrap items-center justify-between gap-2 text-[13.5px] text-[#4B5660]">
              <span>New to CFOFirmLab?</span>
              <div className="flex items-center gap-4">
                <Link href="/book" className="font-bold text-[#2E434D] hover:text-[#DB261E]">
                  Book Discovery Call
                </Link>
                <Link href="/retainer" className="font-bold text-[#DB261E] hover:underline">
                  Activate Retainer →
                </Link>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#F1F3F5] flex items-center justify-between text-[13px] text-[#7B858A]">
              <span>Managing CPA or Advisory Staff?</span>
              <Link
                href="/admin"
                className="font-bold text-[#101E32] hover:text-[#DB261E] transition-colors"
              >
                Firm Staff? Open Admin Console →
              </Link>
            </div>
          </div>

          {/* Right: 1-Click Live Demo Workspace Card */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-[20px] overflow-hidden border border-[#FFE3E6] bg-white shadow-[0_14px_34px_rgba(219,38,30,0.1)]">
            <div className="crimson-bottom-cta p-7 text-white">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/30 px-3 py-1 text-[11.5px] font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                1-Click Interactive Preview
              </div>
              <h2 className="font-heading text-[24px] font-bold leading-snug">
                Explore Live Demo Workspace
              </h2>
              <p className="mt-2 text-[14.5px] text-white/90 leading-relaxed">
                Step straight into <strong>Apex Studio LLC</strong> (Fractional CFO Tier) pre-loaded
                with 12 months of financials, interactive reports, CSV downloads, and a live file vault.
              </p>
            </div>

            <div className="p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-2.5 text-[13.5px] sm:text-[14px] text-[#4B5660]">
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#F1F3F5]">
                  <span>Demo Company</span>
                  <strong className="text-[#101E32] text-right">Apex Studio LLC (PT PMA)</strong>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#F1F3F5]">
                  <span>Active Tier</span>
                  <strong className="text-[#DB261E] text-right">Fractional CFO (Rp 48.000.000/mo)</strong>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F3F5]">
                  <span>Demo Email</span>
                  <code className="text-[13px] font-bold text-[#2E434D]">demo@apexstudio.io</code>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span>Demo Password</span>
                  <code className="text-[13px] font-bold text-[#2E434D]">cfofirmlab2026</code>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={demoLoading}
                  className="btn-pill btn-hero-primary w-full justify-center py-3.5 disabled:opacity-60"
                >
                  {demoLoading
                    ? 'Opening Demo Workspace...'
                    : 'Explore Demo Workspace (Apex Studio)'}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <div className="flex items-center justify-center gap-1.5 text-[12.5px] text-[#7B858A]">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  Full uploads, CSV exports &amp; advisor messaging enabled
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter topSurface="light" />
    </div>
  );
};

