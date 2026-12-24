'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { HOME_COPY } from '../../lib/translations';
import type { HeroSlideConfig } from '../../types';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
}

const HERO_IMAGE_SRC = '/Homepage/hero-section.jpg';
const HERO_VIDEO_SRC = '/Homepage/hero-section.mp4';
const VIDEO_READY_TIMEOUT_MS = 3500;

function hasGoodConnectionForVideo(): boolean {
  if (typeof window === 'undefined') return false;

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }

  const nav = navigator as NavigatorWithConnection;
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  if (!conn) return true;

  if (conn.saveData) return false;

  const slowTypes = new Set(['slow-2g', '2g', '3g']);
  if (conn.effectiveType && slowTypes.has(conn.effectiveType.toLowerCase())) {
    return false;
  }

  if (typeof conn.downlink === 'number' && conn.downlink > 0 && conn.downlink < 2.5) {
    return false;
  }

  if (typeof conn.rtt === 'number' && conn.rtt > 350) {
    return false;
  }

  return true;
}

function splitHeadlineAccent(headline: string): { main: string; accent: string } {
  const cleaned = headline.trim();
  const periodIdx = cleaned.indexOf('. ');
  if (periodIdx > 0 && periodIdx < cleaned.length - 3) {
    return {
      main: cleaned.slice(0, periodIdx + 1),
      accent: cleaned.slice(periodIdx + 2),
    };
  }
  const words = cleaned.split(/\s+/);
  if (words.length >= 4) {
    return {
      main: words.slice(0, -2).join(' '),
      accent: words.slice(-2).join(' '),
    };
  }
  return { main: cleaned, accent: '' };
}

interface HeroCarouselProps {
  slides: HeroSlideConfig[];
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ slides }) => {
  const slide = slides[0];
  const { lang, isId } = useLanguage();
  const copy = HOME_COPY[lang].hero;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const evaluateConnection = () => {
      const good = hasGoodConnectionForVideo();
      setShouldLoadVideo(good);
      if (!good) setVideoReady(false);
    };

    evaluateConnection();

    const nav = navigator as NavigatorWithConnection;
    const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
    conn?.addEventListener?.('change', evaluateConnection);
    return () => {
      conn?.removeEventListener?.('change', evaluateConnection);
    };
  }, []);

  useEffect(() => {
    if (!shouldLoadVideo || videoReady) return;
    const timer = window.setTimeout(() => {
      const el = videoRef.current;
      if (!el || el.readyState < 3) {
        setShouldLoadVideo(false);
        setVideoReady(false);
      }
    }, VIDEO_READY_TIMEOUT_MS);

    return () => window.clearTimeout(timer);
  }, [shouldLoadVideo, videoReady]);

  if (!slide) return null;

  const activeEyebrow = isId ? copy.eyebrow : slide.eyebrow || copy.eyebrow;
  const activeHeadline = isId ? copy.headline : slide.headline || copy.headline;
  const activeSubcopy = isId ? copy.subcopy : slide.subcopy || copy.subcopy;
  const activePrimaryLabel = isId ? copy.primaryLabel : slide.primaryLabel || copy.primaryLabel;
  const activeSecondaryLabel = isId
    ? copy.secondaryLabel
    : slide.secondaryLabel || copy.secondaryLabel;

  const { main, accent } = splitHeadlineAccent(activeHeadline);
  const posterSrc = HERO_IMAGE_SRC;

  const scrollToSection = (hash: string) => {
    const el = document.getElementById(hash.replace('#', ''));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="top"
      className="relative bg-white border-b border-[#E9EBED]"
      aria-label="CFOFirmLab Executive Advisory Overview"
    >
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Pure Editorial Typography & Proof */}
          <div className="lg:col-span-6">
            {/* Understated Architectural Eyebrow */}
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span className="w-6 h-[2px] bg-[#DB261E] rounded-full shrink-0" aria-hidden="true" />
              <span className="font-hero text-[11.5px] sm:text-[12px] font-bold tracking-[0.12em] uppercase text-[#4B5660]">
                {activeEyebrow}
              </span>
            </div>

            {/* Solid High-Contrast Ink Display Headline with Single Crimson Accent */}
            <h1 className="font-heading text-[34px] sm:text-[46px] xl:text-[52px] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#101E32]">
              {main}
              {accent && (
                <>
                  {' '}
                  <span className="text-[#DB261E]">{accent}</span>
                </>
              )}
            </h1>

            {/* Calm Editorial Subcopy */}
            <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.65] text-[#4B5660] max-w-[540px]">
              {activeSubcopy}
            </p>

            {/* Clean Dual CTA Row */}
            <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              {slide.primaryTo.startsWith('#') ? (
                <button
                  type="button"
                  onClick={() => scrollToSection(slide.primaryTo)}
                  className="btn-pill btn-section-primary py-3.5 px-6 w-full sm:w-auto"
                >
                  {activePrimaryLabel}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              ) : (
                <Link
                  href={slide.primaryTo}
                  className="btn-pill btn-section-primary py-3.5 px-6 w-full sm:w-auto"
                >
                  {activePrimaryLabel}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              )}

              <Link
                href={slide.secondaryTo}
                className="btn-pill bg-white border border-[#CBD5E1] hover:border-[#101E32] text-[#101E32] hover:bg-[#F8FAFD] py-3.5 px-6 w-full sm:w-auto"
              >
                <CalendarCheck className="w-4 h-4 text-[#DB261E] shrink-0" />
                {activeSecondaryLabel}
              </Link>
            </div>

            {/* Quiet 3-Column Trust Proof Strip */}
            <div className="mt-9 pt-6 border-t border-[#E9EBED] grid grid-cols-3 gap-4 max-w-[520px]">
              <div>
                <div className="font-hero text-[20px] sm:text-[23px] font-extrabold text-[#101E32] leading-none">
                  340+
                </div>
                <div className="mt-1.5 text-[12px] sm:text-[12.5px] font-semibold text-[#7B858A] leading-snug">
                  {copy.stat1Label}
                </div>
              </div>
              <div className="border-l border-[#E9EBED] pl-4">
                <div className="font-hero text-[20px] sm:text-[23px] font-extrabold text-[#101E32] leading-none">
                  {isId ? 'Hari ke-5' : 'Day 5'}
                </div>
                <div className="mt-1.5 text-[12px] sm:text-[12.5px] font-semibold text-[#7B858A] leading-snug">
                  {copy.stat2Label}
                </div>
              </div>
              <div className="border-l border-[#E9EBED] pl-4">
                <div className="font-hero text-[20px] sm:text-[23px] font-extrabold text-[#DB261E] leading-none">
                  {copy.stat3Value}
                </div>
                <div className="mt-1.5 text-[12px] sm:text-[12.5px] font-semibold text-[#7B858A] leading-snug">
                  {copy.stat3Label}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Editorial Visual (Adaptive Silent Video with Instant Image Fallback) */}
          <div className="lg:col-span-6">
            <div className="relative">
              {/* Subtle Architectural Offset Frame */}
              <div
                className="hidden sm:block absolute -inset-2.5 rounded-[28px] bg-[#F5F5F5] border border-[#E9EBED]/80 -z-10"
                aria-hidden="true"
              />

              <div className="relative aspect-[16/10] w-full rounded-[20px] sm:rounded-[22px] overflow-hidden border border-[#E9EBED] bg-[#EDF2F7] shadow-[0_22px_54px_rgba(16,30,50,0.12)]">
                <img
                  src={posterSrc}
                  alt={
                    slide.imageAlt ||
                    'Indonesian Managing CPA and startup founder reviewing quarterly financials in Jakarta SCBD office'
                  }
                  fetchPriority="high"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />

                {shouldLoadVideo && (
                  <video
                    ref={videoRef}
                    src={HERO_VIDEO_SRC}
                    poster={posterSrc}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    aria-label="CFOFirmLab Jakarta advisory session"
                    onCanPlayThrough={() => setVideoReady(true)}
                    onPlaying={() => setVideoReady(true)}
                    onError={() => {
                      setShouldLoadVideo(false);
                      setVideoReady(false);
                    }}
                    className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                      videoReady ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                )}
              </div>

              {/* Single Understated Editorial Credential Bar */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:left-5 sm:right-5 sm:-bottom-5 bg-white/95 backdrop-blur-md rounded-[14px] border border-[#E9EBED] shadow-[0_12px_30px_rgba(16,30,50,0.09)] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[10px] bg-[#DCFCE7] text-[#15803D] inline-flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="font-heading text-[14px] font-bold text-[#101E32] truncate">
                      {copy.podTitle}
                    </div>
                    <div className="text-[12px] text-[#7B858A] truncate">{copy.podSub}</div>
                  </div>
                </div>
                <Link
                  href="/portal/login"
                  className="text-[12.5px] font-extrabold text-[#DB261E] hover:underline whitespace-nowrap shrink-0"
                >
                  {copy.previewPortal}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
