'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

interface LanguageToggleProps {
  compact?: boolean;
  className?: string;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  compact = false,
  className = '',
}) => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center rounded-full bg-[#F5F5F5] border border-[#E9EBED] p-0.5 shrink-0 ${className}`}
    >
      {!compact && <Globe className="w-3.5 h-3.5 text-[#7B858A] ml-2 mr-1 shrink-0 hidden sm:block" />}
      <button
        type="button"
        onClick={() => setLang('id')}
        aria-pressed={lang === 'id'}
        className={`px-2.5 py-1 rounded-full text-[11.5px] font-extrabold tracking-wide transition-all cursor-pointer ${
          lang === 'id'
            ? 'bg-[#DB261E] text-white shadow-xs'
            : 'text-[#4B5660] hover:text-[#101E32]'
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 rounded-full text-[11.5px] font-extrabold tracking-wide transition-all cursor-pointer ${
          lang === 'en'
            ? 'bg-[#101E32] text-white shadow-xs'
            : 'text-[#4B5660] hover:text-[#101E32]'
        }`}
      >
        EN
      </button>
    </div>
  );
};

