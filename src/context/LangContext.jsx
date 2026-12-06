import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translate, translateStatus } from '../utils/i18n';

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('sahulat_lang') || 'en');

  // Flip document direction so Urdu renders right-to-left.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    localStorage.setItem('sahulat_lang', lang);
  }, [lang]);

  const t = useCallback((key) => translate(lang, key), [lang]);
  const ts = useCallback((s) => translateStatus(lang, s), [lang]);

  return <LangContext.Provider value={{ lang, setLang, t, ts }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
