'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Home,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandIcon, BrandMark } from '../components/BrandMark';
import { LanguageToggle } from '../components/LanguageToggle';
import { adminApiRequest, setAdminToken } from '../lib/api';
import { useLanguage } from '../lib/i18n';
import type { AdminStaffProfile } from '../types';

export const AdminLoginPage: React.FC = () => {
  const router = useRouter();
  const { isId } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activePersonaLoading, setActivePersonaLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const quickStaffAccounts = [
    {
      personaId: 'elena',
      name: 'Elena Vance, CPA',
      role: isId ? 'Managing CPA & Lead Fractional CFO' : 'Managing CPA & Lead Fractional CFO',
      badge: 'Managing CPA',
      email: 'admin@cfofirmlab.io',
      initials: 'EV',
      accent: 'bg-[#DB261E] text-white',
      description: isId
        ? 'Pengawasan firma penuh, KPI MRR, board deck & strategi klien.'
        : 'Full firm oversight, MRR metrics, board decks & client strategy.',
    },
    {
      personaId: 'marcus',
      name: 'Marcus Chen, CPA',
      role: isId ? 'Kepala Strategi Pajak' : 'Tax Strategy Lead',
      badge: 'Tax Lead',
      email: 'marcus.chen@cfofirmlab.io',
      initials: 'MC',
      accent: 'bg-[#101E32] text-white',
      description: isId
        ? 'Tenggat kepatuhan SPT, review dokumen CPA & proyeksi pajak kuartalan.'
        : 'Tax compliance deadlines, CPA document review & quarterly vouchers.',
    },
    {
      personaId: 'priya',
      name: 'Priya Nair',
      role: isId ? 'Senior Bookkeeper & Close Lead' : 'Senior Bookkeeper & Close Lead',
      badge: 'Close Lead',
      email: 'priya.nair@cfofirmlab.io',
      initials: 'PN',
      accent: 'bg-[#2E434D] text-white',
      description: isId
        ? 'Tahapan tutup buku Hari 1 hingga Hari 5, rekonsiliasi bank & permintaan dokumen.'
        : 'Day 1 to Day 5 monthly close steps, bank feeds & client document requests.',
    },
  ];

  const handleQuickAccountLogin = async (personaId: string) => {
    setError(null);
    setActivePersonaLoading(personaId);
    try {
      const res = await adminApiRequest<{ token: string; admin: AdminStaffProfile }>(
        '/api/auth/admin',
        {
          method: 'POST',
          body: JSON.stringify({ demo: true, personaId }),
        },
        false
      );
      setAdminToken(res.token);
      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign into Firm Admin Console.');
    } finally {
      setActivePersonaLoading(null);
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await adminApiRequest<{ token: string; admin: AdminStaffProfile }>(
        '/api/auth/admin',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        },
        false
      );
      setAdminToken(res.token);
      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Crisp White Top Bar */}
      <header className="bg-white border-b border-[#E9EBED] h-[62px] sm:h-[68px] flex items-center">
        <div className="max-w-[1140px] w-full mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Mobile Stacked Lockup (Zero Horizontal Collision) */}
            <Link href="/" className="flex sm:hidden items-center gap-2 min-w-0 shrink-0">
              <BrandIcon className="w-8 h-8" />
              <span className="flex flex-col leading-none">
                <span className="font-heading font-extrabold text-[15.5px] tracking-tight">
                  <span className="text-[#101E32]">CFOFirm</span>
                  <span className="text-[#DB261E]">Lab</span>
                </span>
                <span className="mt-0.5 inline-flex items-center w-fit rounded bg-[#101E32] text-white text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-[2px]">
                  Firm Admin
                </span>
              </span>
            </Link>

            <Link href="/" className="hidden sm:inline-flex shrink-0">
              <BrandMark size="sm" showSubtitle={false} />
            </Link>
            <span className="hidden sm:inline-flex rounded-full bg-[#101E32] text-white text-[11.5px] font-extrabold px-3 py-1 tracking-wide shrink-0">
              Firm Admin
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageToggle compact />
            <Link
              href="/"
              aria-label={isId ? 'Beranda' : 'Website'}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DD2B23] bg-white hover:bg-[#FFF0F2] text-[#DB261E] font-bold transition-colors w-[34px] h-[34px] sm:w-auto sm:h-auto sm:py-2 sm:px-3.5 text-[12.5px] sm:text-[13px] shrink-0"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{isId ? 'Beranda' : 'Website'}</span>
            </Link>
            <Link
              href="/portal"
              aria-label={isId ? 'Portal Klien' : 'Portal'}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E9EBED] bg-[#F5F5F5] hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] font-bold transition-colors w-[34px] h-[34px] sm:w-auto sm:h-auto sm:py-2 sm:px-3.5 text-[12.5px] sm:text-[13px] shrink-0"
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Portal</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-8 sm:py-14 px-3 sm:px-6">
        <div className="max-w-[960px] w-full space-y-6">
          {/* Hero 1-Click Staff Account Switcher Card */}
          <div className="bg-white rounded-[20px] border border-[#E9EBED] shadow-[0_12px_32px_rgba(46,67,77,0.08)] overflow-hidden">
            <div className="bg-[#101E32] px-5 py-6 sm:px-9 sm:py-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DB261E] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-wider mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  {isId ? 'Login Staf Prototipe 1-Klik' : '1-Click Prototype Staff Login'}
                </div>
                <h1 className="font-heading text-[24px] sm:text-[32px] font-bold leading-tight">
                  {isId
                    ? 'Pilih Akun Staf untuk Masuk Firm Admin'
                    : 'Choose a Staff Account to Enter Firm Admin'}
                </h1>
                <p className="mt-1.5 text-[14px] sm:text-[14.5px] text-white/80">
                  {isId
                    ? 'Klik kartu anggota tim di bawah untuk masuk seketika tanpa mengetik kata sandi.'
                    : 'Click any team member card below to sign in instantly, with no password typing needed.'}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3.5 py-2 text-[12.5px] font-semibold text-white/90 shrink-0 self-start sm:self-center">
                <ShieldCheck className="w-4 h-4 text-[#86EFAC]" />
                {isId ? 'Sinkronisasi 2 Arah Live' : 'Live 2-Way Portal Sync'}
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {error && (
                <div className="mb-5 rounded-[12px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3.5 flex items-center gap-2 text-[13.5px] font-semibold text-[#DB261E]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              {/* 3 Clickable 1-Click Staff Account Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {quickStaffAccounts.map((acc) => {
                  const isBusy = activePersonaLoading === acc.personaId;
                  const disabled = activePersonaLoading !== null;
                  return (
                    <button
                      key={acc.personaId}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleQuickAccountLogin(acc.personaId)}
                      className="group text-left rounded-[16px] border-2 border-[#E9EBED] hover:border-[#DB261E] bg-white hover:bg-[#FFF9F9] p-5 transition-all shadow-[0_6px_18px_rgba(46,67,77,0.04)] hover:shadow-[0_12px_26px_rgba(219,38,30,0.12)] hover:-translate-y-0.5 flex flex-col justify-between gap-4 cursor-pointer disabled:opacity-60"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3.5">
                          <span
                            className={`w-12 h-12 rounded-[14px] font-heading font-extrabold text-[17px] inline-flex items-center justify-center shadow-sm ${acc.accent}`}
                          >
                            {acc.initials}
                          </span>
                          <span className="rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11px] font-extrabold px-2.5 py-0.5">
                            {acc.badge}
                          </span>
                        </div>

                        <h2 className="font-heading text-[19px] font-bold text-[#101E32] group-hover:text-[#DB261E] transition-colors">
                          {acc.name}
                        </h2>
                        <div className="text-[12.5px] font-bold text-[#4B5660] mt-0.5">
                          {acc.role}
                        </div>
                        <p className="mt-2.5 text-[13px] leading-relaxed text-[#7B858A]">
                          {acc.description}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-[#F1F3F5] flex items-center justify-between gap-2">
                        <code className="text-[11.5px] text-[#7B858A] truncate">{acc.email}</code>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#DB261E] text-white text-[12px] font-extrabold px-3 py-1.5 shrink-0 group-hover:bg-[#C52327]">
                          {isBusy
                            ? isId
                              ? 'Masuk...'
                              : 'Signing in...'
                            : isId
                            ? 'Masuk'
                            : 'Enter'}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Collapsible Manual Email / Password Fallback */}
              <div className="mt-6 pt-5 border-t border-[#F1F3F5]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowManual((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#4B5660] hover:text-[#DB261E] cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    {isId
                      ? 'Atau masuk manual dengan email & kata sandi'
                      : 'Or sign in manually with email & password'}
                    {showManual ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  <Link
                    href="/portal/login"
                    className="text-[13.5px] font-bold text-[#DB261E] hover:underline"
                  >
                    {isId ? 'Mencari Portal Klien? Beralih →' : 'Looking for Client Portal? Switch →'}
                  </Link>
                </div>

                {showManual && (
                  <form
                    onSubmit={handleStaffLogin}
                    className="mt-4 rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end"
                  >
                    <div className="sm:col-span-5">
                      <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                        {isId ? 'Email Staf' : 'Staff Email'}
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="admin@cfofirmlab.io"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                        {isId ? 'Kata Sandi' : 'Password'}{' '}
                        <span className="font-normal text-[#7B858A]">(admin2026)</span>
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="admin2026"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-pill btn-section-primary w-full justify-center py-2.5 disabled:opacity-60"
                      >
                        {loading
                          ? isId
                            ? 'Masuk...'
                            : 'Signing In...'
                          : isId
                          ? 'Masuk'
                          : 'Sign In'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
