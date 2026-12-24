'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  FileCheck2,
  Globe2,
  Menu,
  Scale,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { LanguageToggle } from './LanguageToggle';
import { useLanguage } from '../lib/i18n';
import { NAV_COPY } from '../lib/translations';

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'tax-advisory': ShieldCheck,
  'transfer-pricing': Scale,
  'private-client': UserCheck,
  'tax-compliance': FileCheck2,
};

export const SiteHeader: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLanguage();
  const nav = NAV_COPY[lang];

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

  const handleHomeSectionLink = (hash: string) => {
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

  const isHomeActive = pathname === '/' && activeHash !== '#pricing';
  const isServicesActive = pathname === '/services';
  const isAboutActive = pathname === '/about';
  const isHowActive = pathname === '/how-it-works';
  const isPricingActive = pathname === '/' && activeHash === '#pricing';
  const isFaqActive = pathname === '/faq';

  const navLinkClass = (active: boolean) =>
    `relative font-nav text-[14.5px] xl:text-[15.5px] font-semibold px-1 py-2 transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap ${
      active ? 'text-[#D9251B]' : 'text-[#2E434D] hover:text-[#D9251B]'
    }`;

  return (
    <header className="sticky top-0 z-50 h-[70px] sm:h-[79px] bg-white header-shadow border-b border-[#E9EBED]/70 no-print">
      <div className="max-w-[1260px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left Brand */}
        <Link
          href="/"
          onClick={() => {
            setActiveHash('');
            if (pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="focus:outline-none shrink-0"
        >
          <BrandMark size="md" />
        </Link>

        {/* Center Navigation */}
        <nav
          className="hidden lg:flex items-center gap-4 xl:gap-6"
          aria-label="Primary Navigation"
        >
          <Link
            href="/"
            onClick={() => {
              setActiveHash('');
              if (pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className={navLinkClass(isHomeActive)}
          >
            {nav.home}
            {isHomeActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </Link>

          {/* Services Dropdown linking to dedicated /services practice areas */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              className={navLinkClass(isServicesActive || servicesOpen)}
              aria-expanded={servicesOpen}
            >
              {nav.services}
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
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[360px] bg-white rounded-[18px] border border-[#E9EBED] shadow-[0_20px_48px_rgba(16,30,50,0.12)] p-2.5 z-50">
                <div className="space-y-1">
                  {nav.servicesMenu.map((item) => {
                    const Icon = SERVICE_ICONS[item.id] || Globe2;
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setServicesOpen(false)}
                        className="w-full text-left flex items-start gap-3 p-3 rounded-[12px] hover:bg-[#FFF0F2] transition-colors group"
                      >
                        <span className="w-10 h-10 rounded-[10px] blush-icon-tile text-[#DB261E] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-heading text-[15.5px] font-bold text-[#2E434D] group-hover:text-[#DB261E] leading-snug">
                            {item.title}
                          </div>
                          <div className="text-[12.5px] text-[#4B5660] leading-snug mt-0.5">
                            {item.desc}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
                <div className="mt-2 pt-2 border-t border-[#F1F3F5] px-2">
                  <Link
                    href="/services"
                    onClick={() => setServicesOpen(false)}
                    className="flex items-center justify-between py-2 px-2 rounded-[10px] text-[13.5px] font-extrabold text-[#DB261E] hover:bg-[#FFF0F2] transition-colors"
                  >
                    <span>{nav.allServices}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link href="/about" className={navLinkClass(isAboutActive)}>
            {nav.about}
            {isAboutActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </Link>

          <Link href="/how-it-works" className={navLinkClass(isHowActive)}>
            {nav.howItWorks}
            {isHowActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => handleHomeSectionLink('#pricing')}
            className={navLinkClass(isPricingActive)}
          >
            {nav.pricing}
            {isPricingActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </button>

          <Link href="/faq" className={navLinkClass(isFaqActive)}>
            {nav.faq}
            {isFaqActive && (
              <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] rounded-full bg-[#D9251B]" />
            )}
          </Link>
        </nav>

        {/* Right Language Toggle + Dual Action Pills */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <LanguageToggle compact />
          <Link
            href="/portal"
            className="btn-pill btn-header-outline text-[13.5px] px-3.5 py-2 whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            {nav.clientPortal}
          </Link>
          <Link
            href="/book"
            className="btn-pill btn-header-solid text-[13.5px] px-4 py-2 whitespace-nowrap"
          >
            {nav.bookCall}
          </Link>
        </div>

        {/* Mobile Right Controls: Always-Visible ID/EN Toggle + Hamburger */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <LanguageToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[12px] border border-[#E9EBED] text-[#2E434D] hover:bg-[#FFF0F2] hover:text-[#DB261E] transition-colors"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[70px] sm:top-[79px] bottom-0 bg-white z-50 overflow-y-auto border-t border-[#E9EBED] px-5 py-6">
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`font-nav text-[17px] font-bold py-3 border-b border-[#F1F3F5] ${
                isHomeActive ? 'text-[#DB261E]' : 'text-[#2E434D]'
              }`}
            >
              {nav.home}
            </Link>

            <div className="py-3 border-b border-[#F1F3F5]">
              <Link
                href="/services"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between font-nav text-[17px] font-bold text-[#2E434D] hover:text-[#DB261E] mb-2"
              >
                <span>{nav.services}</span>
                <span className="text-[12px] font-extrabold text-[#DB261E]">{nav.allServices}</span>
              </Link>
              <div className="flex flex-col gap-1.5 pl-2">
                {nav.servicesMenu.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-left py-1.5 font-nav text-[15px] font-semibold text-[#4B5660] hover:text-[#DB261E]"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className={`font-nav text-[17px] font-bold py-3 border-b border-[#F1F3F5] ${
                isAboutActive ? 'text-[#DB261E]' : 'text-[#2E434D]'
              }`}
            >
              {nav.about}
            </Link>

            <Link
              href="/how-it-works"
              onClick={() => setMobileOpen(false)}
              className={`font-nav text-[17px] font-bold py-3 border-b border-[#F1F3F5] ${
                isHowActive ? 'text-[#DB261E]' : 'text-[#2E434D]'
              }`}
            >
              {nav.howItWorks}
            </Link>

            <button
              type="button"
              onClick={() => handleHomeSectionLink('#pricing')}
              className="text-left font-nav text-[17px] font-bold text-[#2E434D] py-3 border-b border-[#F1F3F5]"
            >
              {nav.pricing}
            </button>

            <Link
              href="/faq"
              onClick={() => setMobileOpen(false)}
              className={`font-nav text-[17px] font-bold py-3 border-b border-[#F1F3F5] ${
                isFaqActive ? 'text-[#DB261E]' : 'text-[#2E434D]'
              }`}
            >
              {nav.faq}
            </Link>

            <div className="pt-5 flex flex-col gap-3">
              <Link
                href="/book"
                onClick={() => setMobileOpen(false)}
                className="btn-pill btn-header-solid w-full justify-center py-3.5"
              >
                {nav.bookCall}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/retainer"
                onClick={() => setMobileOpen(false)}
                className="btn-pill btn-section-secondary w-full justify-center py-3"
              >
                {nav.startRetainer}
              </Link>
              <Link
                href="/portal"
                onClick={() => setMobileOpen(false)}
                className="btn-pill btn-header-outline w-full justify-center py-3"
              >
                {nav.clientPortal}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
