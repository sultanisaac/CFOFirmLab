import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { adminApiRequest, setAdminToken } from '../lib/api';
import type { AdminStaffProfile } from '../types';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await adminApiRequest<{ token: string; admin: AdminStaffProfile }>(
        '/api/auth/admin',
        {
          method: 'POST',
          body: JSON.stringify({ demo: true }),
        },
        false
      );
      setAdminToken(res.token);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to launch Firm Admin Console.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Crisp White Top Bar */}
      <header className="bg-white border-b border-[#E9EBED] h-[74px] flex items-center">
        <div className="max-w-[1140px] w-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/">
              <BrandMark size="sm" showSubtitle={false} />
            </Link>
            <span className="rounded-full bg-[#101E32] text-white text-[11.5px] font-extrabold px-3 py-1 tracking-wide">
              Firm Admin
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link to="/" className="btn-pill btn-header-outline text-[13px] py-2 px-3.5">
              View Website
            </Link>
            <Link to="/portal" className="btn-pill bg-[#F5F5F5] border border-[#E9EBED] text-[#2E434D] hover:text-[#DB261E] text-[13px] py-2 px-3.5">
              Client Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6">
        <div className="max-w-[960px] w-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left: Staff Credentials Login */}
          <div className="lg:col-span-7 bg-white rounded-[18px] border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.067)] p-7 sm:p-9">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#101E32] text-white text-[11.5px] font-extrabold px-3 py-1 mb-4">
              INTERNAL PRACTICE BACK OFFICE
            </div>
            <h1 className="font-heading text-[30px] font-bold text-[#2E434D] leading-tight">
              Sign In to <span className="text-[#DB261E]">Firm Admin Console</span>
            </h1>
            <p className="mt-1.5 text-[14.5px] text-[#4B5660]">
              Manage discovery call pipeline, active retainers, CPA document reviews, published
              financial reports, close/tax milestones, and client advisory messages in real time.
            </p>

            <form onSubmit={handleStaffLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                  Staff Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@cfofirmlab.io"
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
                  placeholder="Enter staff password"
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
                {loading ? 'Signing In…' : 'Sign In to Firm Admin'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#F1F3F5] flex items-center justify-between text-[13px] text-[#7B858A]">
              <span>Looking for your client workspace?</span>
              <Link to="/portal/login" className="font-bold text-[#DB261E] hover:underline">
                Go to Client Portal →
              </Link>
            </div>
          </div>

          {/* Right: 1-Click Demo Staff Access */}
          <div className="lg:col-span-5 rounded-[18px] overflow-hidden border border-[#E9EBED] bg-white shadow-[0_14px_34px_rgba(16,30,50,0.09)] flex flex-col justify-between">
            <div className="bg-[#101E32] p-7 text-white relative overflow-hidden">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DB261E] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                1-Click Staff Access
              </div>
              <h2 className="font-heading text-[24px] font-bold leading-snug">
                Elena Vance, Managing CPA
              </h2>
              <p className="mt-2 text-[14px] text-white/85 leading-relaxed">
                Enter the live practice back office synced 2-way with all discovery calls, retainer
                signups, and Client Portal workspaces.
              </p>
            </div>

            <div className="p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-2.5 text-[14px] text-[#4B5660]">
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F3F5]">
                  <span>Staff Role</span>
                  <strong className="text-[#101E32]">Managing CPA &amp; CFO</strong>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F3F5]">
                  <span>Staff Email</span>
                  <code className="text-[13px] font-bold text-[#2E434D]">admin@cfofirmlab.io</code>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span>Staff Password</span>
                  <code className="text-[13px] font-bold text-[#2E434D]">admin2026</code>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleQuickDemo}
                  disabled={demoLoading}
                  className="btn-pill btn-hero-primary w-full justify-center py-3.5 text-center whitespace-normal leading-snug disabled:opacity-60"
                >
                  {demoLoading
                    ? 'Opening Console…'
                    : 'Enter Firm Admin Console (Elena Vance, Managing CPA)'}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <div className="flex items-center justify-center gap-1.5 text-[12.5px] text-[#7B858A]">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  Live 2-way sync with /book, /retainer &amp; /portal
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

