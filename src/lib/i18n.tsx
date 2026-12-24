'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Language = 'id' | 'en';

const STORAGE_KEY = 'cfofirmlab_lang';
const COOKIE_NAME = 'cfofirmlab_lang';

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  isId: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  isId: true,
});

function persistLanguage(next: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
  try {
    document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
  }
}

function readStoredLanguage(): Language | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'id' || val === 'en') return val;
  } catch {
    // Ignore
  }
  try {
    const match = document.cookie.match(/(?:^|;\s*)cfofirmlab_lang=(id|en)(?:;|$)/);
    if (match && (match[1] === 'id' || match[1] === 'en')) {
      return match[1];
    }
  } catch {
    // Ignore
  }
  return null;
}

export const LanguageProvider: React.FC<{
  initialLang?: Language;
  children: React.ReactNode;
}> = ({ initialLang = 'id', children }) => {
  const [lang, setLangState] = useState<Language>(initialLang);

  useEffect(() => {
    const stored = readStoredLanguage();
    if (stored && stored !== lang) {
      setLangState(stored);
      persistLanguage(stored);
    } else {
      persistLanguage(lang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    persistLanguage(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Language = prev === 'id' ? 'en' : 'id';
      persistLanguage(next);
      return next;
    });
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, isId: lang === 'id' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

