import React from 'react';
import { Check } from 'lucide-react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  showSubtitle?: boolean;
}

export const BrandIcon: React.FC<{ className?: string; inverted?: boolean }> = ({
  className = 'w-10 h-10',
  inverted = false,
}) => (
  <span
    className={`inline-flex items-center justify-center rounded-[10px] shrink-0 ${
      inverted ? 'bg-white text-[#DB261E]' : 'bg-[#DB261E] text-white'
    } shadow-[0_6px_16px_rgba(219,38,30,0.22)] ${className}`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 28 28" fill="none" className="w-[62%] h-[62%]">
      <rect x="4" y="16" width="4" height="8" rx="1.2" fill="currentColor" opacity="0.72" />
      <rect x="10.5" y="12.5" width="4" height="11.5" rx="1.2" fill="currentColor" opacity="0.88" />
      <path
        d="M17.5 18.5V8.5M17.5 8.5L13.5 12.2M17.5 8.5L21.5 12.2"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 13L11.5 8.5L16.5 10.5L23 4.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.2 4.5H23.2V8.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  inverted = false,
  showSubtitle = true,
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8 sm:w-9 sm:h-9' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9 sm:w-10 sm:h-10';
  const titleSize =
    size === 'sm' ? 'text-[17px] sm:text-[19px]' : size === 'lg' ? 'text-[22px] sm:text-[24px]' : 'text-[19px] sm:text-[21px]';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 select-none shrink-0">
      <BrandIcon className={iconSize} inverted={inverted} />
      <span className="flex flex-col leading-none">
        <span className={`font-heading font-extrabold tracking-tight ${titleSize}`}>
          <span className={inverted ? 'text-white' : 'text-[#101E32]'}>CFOFirm</span>
          <span className={inverted ? 'text-[#FFE3E6]' : 'text-[#DB261E]'}>Lab</span>
        </span>
        {showSubtitle && (
          <span
            className={`text-[10.5px] sm:text-[11px] font-semibold tracking-[0.02em] mt-0.5 ${
              inverted ? 'text-white/80' : 'text-[#7B858A]'
            }`}
          >
            Finance Made Clear
          </span>
        )}
      </span>
    </span>
  );
};

export const RedCheckBullet: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <li className={`flex items-start gap-2.5 text-[14.5px] sm:text-[15px] leading-[1.55] text-[#333333] ${className}`}>
    <span className="mt-[3px] inline-flex items-center justify-center w-5 h-5 rounded-full border-[1.7px] border-[#DB261E] text-[#DB261E] bg-[#FFF0F2] shrink-0">
      <Check className="w-3 h-3 stroke-[2.8]" />
    </span>
    <span className="min-w-0 break-words">{children}</span>
  </li>
);

interface SectionHeadingProps {
  eyebrow?: string;
  prefix: string;
  highlight: string;
  suffix?: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  prefix,
  highlight,
  suffix = '',
  subtitle,
  align = 'center',
  className = '',
}) => (
  <div className={`${align === 'center' ? 'text-center mx-auto max-w-3xl' : 'text-left'} ${className}`}>
    {eyebrow && (
      <div className="font-heading text-[13.5px] sm:text-[15px] font-bold tracking-[0.04em] uppercase text-[#DB261E] mb-2">
        {eyebrow}
      </div>
    )}
    <h2 className="font-heading text-[26px] sm:text-[32px] md:text-[36px] font-bold leading-[1.2] tracking-[-0.4px] text-[#2E434D]">
      {prefix}
      <span className="text-[#DB261E]">{highlight}</span>
      {suffix}
    </h2>
    {subtitle && (
      <p className="mt-3 text-[15px] sm:text-[16px] md:text-[17px] leading-[1.6] text-[#4B5660]">
        {subtitle}
      </p>
    )}
  </div>
);

interface NotchedAdvisorFrameProps {
  imageSrc: string;
  imageAlt: string;
  topBadge?: {
    icon: React.ReactNode;
    value: string;
    label: string;
  };
  bottomBadge?: {
    icon: React.ReactNode;
    value: string;
    label: string;
  };
}

export const NotchedAdvisorFrame: React.FC<NotchedAdvisorFrameProps> = ({
  imageSrc,
  imageAlt,
  topBadge,
  bottomBadge,
}) => (
  <div className="relative mx-auto w-full max-w-[520px] sm:pt-5 sm:pb-6 sm:px-5">
    {/* Decorative Dot Grid Pattern (hidden on narrow mobile to prevent overflow) */}
    <div
      className="hidden sm:block dot-grid-pattern absolute -top-2 -right-1 w-40 h-40 rounded-3xl opacity-80 pointer-events-none"
      aria-hidden="true"
    />
    <div
      className="hidden sm:block dot-grid-pattern absolute bottom-0 left-0 w-32 h-32 rounded-3xl opacity-70 pointer-events-none"
      aria-hidden="true"
    />

    {/* Pale Blue-Gray Signature Frame (#EDF2F7, 28px radius) */}
    <div className="relative rounded-[24px] sm:rounded-[28px] bg-[#EDF2F7] p-2.5 sm:p-3.5 shadow-[0_14px_34px_rgba(46,67,77,0.09)] border border-[#E2E8F0]">
      <div className="relative overflow-hidden rounded-[18px] sm:rounded-[20px] aspect-[4/3] bg-[#EDF2F7]">
        <img
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-cover object-center"
        />

        {/* Signature Bottom-Left White Notch Housing the Red CFOFirmLab Brand Mark */}
        <div className="absolute bottom-0 left-0 bg-white pt-2.5 pr-3.5 pb-2 pl-2.5 sm:pt-3 sm:pr-4 sm:pb-2.5 sm:pl-3 rounded-tr-[18px] sm:rounded-tr-[22px] shadow-[6px_-4px_20px_rgba(16,30,50,0.08)] flex items-center gap-2">
          <BrandIcon className="w-8 h-8 sm:w-9 sm:h-9" />
          <div className="leading-tight pr-1">
            <div className="font-heading text-[13px] sm:text-[14px] font-bold text-[#101E32]">
              CFOFirm<span className="text-[#DB261E]">Lab</span>
            </div>
            <div className="text-[10.5px] sm:text-[11px] font-semibold text-[#7B858A]">CPA-Led Pod</div>
          </div>
        </div>
      </div>
    </div>

    {/* Desktop Floating Badges; Mobile Clean Stacked Metric Row (Zero Clipping) */}
    {(topBadge || bottomBadge) && (
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:hidden">
        {topBadge && (
          <div className="bg-white rounded-[14px] border border-[#E9EBED] shadow-xs p-2.5 flex items-center gap-2">
            <span className="w-8 h-8 rounded-[10px] bg-[#DB261E] text-white flex items-center justify-center shrink-0">
              {topBadge.icon}
            </span>
            <div className="leading-tight min-w-0">
              <div className="font-heading text-[14px] font-bold text-[#101E32] truncate">{topBadge.value}</div>
              <div className="text-[11px] font-semibold text-[#4B5660] truncate">{topBadge.label}</div>
            </div>
          </div>
        )}
        {bottomBadge && (
          <div className="bg-white rounded-[14px] border border-[#E9EBED] shadow-xs p-2.5 flex items-center gap-2">
            <span className="w-8 h-8 rounded-[10px] blush-icon-tile text-[#DB261E] border border-[#FFE3E6] flex items-center justify-center shrink-0">
              {bottomBadge.icon}
            </span>
            <div className="leading-tight min-w-0">
              <div className="font-heading text-[14px] font-bold text-[#2E434D] truncate">{bottomBadge.value}</div>
              <div className="text-[11px] font-semibold text-[#7B858A] truncate">{bottomBadge.label}</div>
            </div>
          </div>
        )}
      </div>
    )}

    {topBadge && (
      <div className="hidden sm:flex absolute top-0 -right-2 bg-white rounded-[16px] border border-[#E9EBED] shadow-[0_12px_28px_rgba(46,67,77,0.12)] px-3.5 py-2.5 items-center gap-3 z-10">
        <span className="w-10 h-10 rounded-[12px] bg-[#DB261E] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(219,38,30,0.28)]">
          {topBadge.icon}
        </span>
        <div className="leading-tight">
          <div className="font-heading text-[17px] font-bold text-[#101E32]">{topBadge.value}</div>
          <div className="text-[12px] font-semibold text-[#4B5660]">{topBadge.label}</div>
        </div>
      </div>
    )}

    {bottomBadge && (
      <div className="hidden sm:flex absolute bottom-1 -right-1 bg-white rounded-[16px] border border-[#E9EBED] shadow-[0_12px_28px_rgba(46,67,77,0.12)] px-3.5 py-2.5 items-center gap-3 z-10">
        <span className="w-10 h-10 rounded-[12px] blush-icon-tile text-[#DB261E] border border-[#FFE3E6] flex items-center justify-center">
          {bottomBadge.icon}
        </span>
        <div className="leading-tight">
          <div className="font-heading text-[16px] font-bold text-[#2E434D]">{bottomBadge.value}</div>
          <div className="text-[12px] font-semibold text-[#7B858A]">{bottomBadge.label}</div>
        </div>
      </div>
    )}
  </div>
);
