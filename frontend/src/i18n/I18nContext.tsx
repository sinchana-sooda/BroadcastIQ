/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { BroadcastAsrLanguage, TranslationDictionary, UiLanguage } from './types.ts';
import { en } from './translations/en.ts';
import { hi } from './translations/hi.ts';
import { kn } from './translations/kn.ts';

const TRANSLATION_PACKS: Record<UiLanguage, TranslationDictionary> = {
  en,
  hi,
  kn,
};

const STORAGE_UI_LANG_KEY = 'broadcastiq_ui_language';
const STORAGE_ASR_LANG_KEY = 'broadcastiq_asr_language';

export interface I18nContextValue {
  uiLanguage: UiLanguage;
  setUiLanguage: (lang: UiLanguage) => void;
  asrLanguage: BroadcastAsrLanguage;
  setAsrLanguage: (lang: BroadcastAsrLanguage) => void;
  t: TranslationDictionary;
  isSpeechRecognitionSupported: boolean;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectInitialUiLanguage(): UiLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_UI_LANG_KEY);
    if (saved === 'en' || saved === 'hi' || saved === 'kn') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function detectInitialAsrLanguage(): BroadcastAsrLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_ASR_LANG_KEY);
    if (saved === 'en-IN' || saved === 'hi-IN' || saved === 'kn-IN') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en-IN';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [uiLanguage, setUiLanguageState] = useState<UiLanguage>(detectInitialUiLanguage);
  const [asrLanguage, setAsrLanguageState] = useState<BroadcastAsrLanguage>(detectInitialAsrLanguage);

  const setUiLanguage = (lang: UiLanguage) => {
    setUiLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_UI_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  };

  const setAsrLanguage = (lang: BroadcastAsrLanguage) => {
    setAsrLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_ASR_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = uiLanguage;
  }, [uiLanguage]);

  const isSpeechRecognitionSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );

  return (
    <I18nContext.Provider
      value={{
        uiLanguage,
        setUiLanguage,
        asrLanguage,
        setAsrLanguage,
        t: TRANSLATION_PACKS[uiLanguage] || TRANSLATION_PACKS.en,
        isSpeechRecognitionSupported,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
