"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  LANG_COOKIE_NAME,
  LANG_NATIVE_LABELS,
  SUPPORTED_LANGS,
  TRANSLATIONS,
  normalizeLang,
  type Lang,
  type TranslationBundle,
} from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: TranslationBundle;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: TRANSLATIONS.en,
});

export function LanguageProvider({
  initialLang = "en",
  children,
}: {
  initialLang?: Lang;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_COOKIE_NAME);
      if (saved) {
        const normalized = normalizeLang(saved);
        if (normalized !== lang) {
          setLangState(normalized);
          document.cookie = `${LANG_COOKIE_NAME}=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
        }
      }
    } catch {
      // Ignore storage errors
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_COOKIE_NAME, next);
      document.cookie = `${LANG_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang] as unknown as TranslationBundle,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitcher({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`inline-flex shrink-0 items-center rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-0.5 ${className}`}
    >
      {SUPPORTED_LANGS.map((code) => {
        const isActive = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={isActive}
            className={`cursor-pointer whitespace-nowrap rounded-lg font-semibold transition focus-visible:outline-2 focus-visible:outline-[#163A2B] ${
              compact
                ? "min-h-[34px] px-2 py-1 text-[11px]"
                : "min-h-[36px] px-2.5 py-1.5 text-xs"
            } ${
              isActive
                ? "bg-[#163A2B] text-white shadow-xs"
                : "text-[#5A6560] hover:text-[#1D2422]"
            }`}
          >
            {LANG_NATIVE_LABELS[code]}
          </button>
        );
      })}
    </div>
  );
}
