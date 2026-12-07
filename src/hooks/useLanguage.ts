import { useEffect, useState } from 'react';
import { translations } from '../i18n/translations';
import type { Language } from '../types';

const LANG_STORAGE_KEY = 'coordfinder-lang';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (stored === 'en' || stored === 'km') {
    return stored;
  }
  return 'en';
}

export function useLanguage() {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = translations[lang].appName;
  }, [lang]);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  return {
    lang,
    setLang,
    t: translations[lang],
  };
}
