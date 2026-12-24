'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  Menu,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';

export const SiteHeader: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveHash(typeof window !== 'undefined' ? window.location.hash || '' : '');
    setMobileOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSectionLink = (hash: string) => {
    setServicesOpen(false);
    setMobileOpen(false);
    if (pathname !== '/') {
      router.push(`/${hash}`);
      return;
    }
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', hash);
      setActiveHash(hash);
    }
  };

  const isHomeActive = pathname === '/' && !activeHash;
  const isServicesActive =
    pathname === '/' &&
    ['#bookkeeping', '#tax-strategy', '#fractional-cfo'].includes(activeHash);
  const isPricingActive = pathname === '/' && activeHash === '#pricing';
  const isHowActive = pathname === '/' && activeHash === '#how-it-works';
  const isFaqActive = pathname === '/' && activeHash === '#faq';

  const navLinkClass = (active: boolean) =>
    `relative font-nav text-[16px] font-semibold px-1 py-2 transition-colors cursor-pointer inline-flex items-center gap-1 ${
      active ? 'text-[#D9251B]' : 'text-[#2E434D] hover:text-[#D9251B]'
    }`;

  return (
    <header className="sticky top-0 z-50 h-[70px] sm:h-[79px] bg-white header-shadow border-b border-[#E9EBED]/70 no-print">
      <div className="max-w-[1260px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left Brand */}
        <Link
          href="/"
          onClick={() => {
            setActiveHash('');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="focus:outline-none"
        >
          <BrandMark size="md" />
        </Link>

        {/* Center Navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          <Link
            href="/"
            onClick={() => {
              setActiveHash('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={navLinkClass(isHomeActive)}
          >
            Home
            {isHomeActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </Link>

          {/* Services Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              className={navLinkClass(isServicesActive || servicesOpen)}
              aria-expanded={servicesOpen}
            >
              Services
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  servicesOpen ? 'rotate-180 text-[#D9251B]' : ''
                }`}
              />
              {isServicesActive && (
                <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
              )}
            </button>

            {servicesOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[320px] bg-white rounded-[18px] border border-[#E9EBED] shadow-[0_20px_48px_rgba(16,30,50,0.12)] p-2.5 z-50">
                <button
                  type="button"
                  onClick={() => handleSectionLink('#bookkeeping')}
                  className="w-full text-left flex items-start gap-3 p-3 rounded-[12px] hover:bg-[#FFF0F2] transition-colors group"
                >
                  <span className="w-10 h-10 rounded-[10px] blush-icon-tile text-[#DB261E] flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="font-heading text-[16px] font-bold text-[#2E434D] group-hover:text-[#DB261E]">
                      Monthly Bookkeeping
                    </div>
                    <div className="text-[13px] text-[#4B5660] leading-snug">
                      GAAP accrual books & guaranteed Day-5 monthly close.
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSectionLink('#tax-strategy')}
                  className="w-full text-left flex items-start gap-3 p-3 rounded-[12px] hover:bg-[#FFF0F2] transition-colors group"
                >
                  <span className="w-10 h-10 rounded-[10px] blush-icon-tile text-[#DB261E] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="font-heading text-[16px] font-bold text-[#2E434D] group-hover:text-[#DB261E]">
                      Proactive Tax Strategy
                    </div>
                    <div className="text-[13px] text-[#4B5660] leading-snug">
                      Quarterly planning, S-Corp optimization & 1120/1065 returns.
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSectionLink('#fractional-cfo')}
                  className="w-full text-left flex items-start gap-3 p-3 rounded-[12px] hover:bg-[#FFF0F2] transition-colors group"
                >
                  <span className="w-10 h-10 rounded-[10px] blush-icon-tile text-[#DB261E] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="font-heading text-[16px] font-bold text-[#2E434D] group-hover:text-[#DB261E]">
                      Fractional CFO Advisory
                    </div>
                    <div className="text-[13px] text-[#4B5660] leading-snug">
                      13-week cash runway, 3-year models & board reporting.
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSectionLink('#pricing')}
            className={navLinkClass(isPricingActive)}
          >
            Pricing Tiers
            {isPricingActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSectionLink('#how-it-works')}
            className={navLinkClass(isHowActive)}
          >
            How It Works
            {isHowActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSectionLink('#faq')}
            className={navLinkClass(isFaqActive)}
          >
            FAQ
            {isFaqActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </button>
        </nav>

        {/* Right Dual Action Pills */}
        <div className="hidden lg:flex items-center gap-3">
          <Link href="/portal" className="btn-pill btn-header-outline">
            <BarChart3 className="w-4 h-4" />
            Client Portal
          </Link>
          <Link href="/book" className="btn-pill btn-header-solid">
            Book Discovery Call
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[12px] border border-[#E9EBED] text-[#2E434D] hover:bg-[#FFF0F2] hover:text-[#DB261E] transition-colors"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[70px] sm:top-[79px] bottom-0 bg-white z-50 overflow-y-auto border-t border-[#E9EBED] px-5 py-6">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="font-nav text-[17px] font-bold text-[#2E434D] py-3 border-b border-[#F1F3F5]"
            >
              Home
            </Link>

            <div className="py-3 border-b border-[#F1F3F5]">
              <div className="font-heading text-[13px] font-bold uppercase tracking-wider text-[#7B858A] mb-2">
                Services
              </div>
              <div className="flex flex-col gap-2 pl-1">
                <button
                  type="button"
                  onClick={() => handleSectionLink('#bookkeeping')}
                  className="text-left py-1.5 font-nav text-[16px] font-semibold text-[#2E434D] hover:text-[#DB261E]"
                >
                  Monthly Bookkeeping
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionLink('#tax-strategy')}
                  className="text-left py-1.5 font-nav text-[16px] font-semibold text-[#2E434D] hover:text-[#DB261E]"
                >
                  Proactive Tax Strategy
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionLink('#fractional-cfo')}
                  className="text-left py-1.5 font-nav text-[16px] font-semibold text-[#2E434D] hover:text-[#DB261E]"
                >
                  Fractional CFO Advisory
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSectionLink('#pricing')}
              className="text-left font-nav text-[17px] font-bold text-[#2E434D] py-3 border-b border-[#F1F3F5]"
            >
              Pricing Tiers
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#how-it-works')}
              className="text-left font-nav text-[17px] font-bold text-[#2E434D] py-3 border-b border-[#F1F3F5]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#faq')}
              className="text-left font-nav text-[17px] font-bold text-[#2E434D] py-3 border-b border-[#F1F3F5]"
            >
              FAQ
            </button>

            <div className="pt-5 flex flex-col gap-3">
              <Link href="/book" className="btn-pill btn-header-solid w-full justify-center py-3.5">
                Book Discovery Call
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/retainer" className="btn-pill btn-section-secondary w-full justify-center py-3">
                Start Monthly Retainer
              </Link>
              <Link href="/portal" className="btn-pill btn-header-outline w-full justify-center py-3">
                Client Portal Login
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

