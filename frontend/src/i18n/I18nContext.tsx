/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type {
  BroadcastAsrLanguage,
  SpokenLanguageSetting,
  TranscriptLanguage,
  TranslationDictionary,
  UiLanguage,
} from './types.ts';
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
const STORAGE_SPOKEN_LANG_KEY = 'broadcastiq_spoken_language';
const STORAGE_TRANSCRIPT_LANG_KEY = 'broadcastiq_transcript_language';

const CONCRETE_ASR_LANGUAGES: BroadcastAsrLanguage[] = ['en-IN', 'hi-IN', 'kn-IN'];
const TRANSCRIPT_LANGUAGES: TranscriptLanguage[] = ['en', 'hi', 'kn'];

export interface I18nContextValue {
  uiLanguage: UiLanguage;
  setUiLanguage: (lang: UiLanguage) => void;
  /** Source language selected for media recognition. `auto` uses Whisper detection. */
  spokenLanguage: SpokenLanguageSetting;
  setSpokenLanguage: (lang: SpokenLanguageSetting) => void;
  /** Independent viewer-selected language for the translated transcript. */
  transcriptLanguage: TranscriptLanguage;
  setTranscriptLanguage: (lang: TranscriptLanguage) => void;
  /** Concrete language used by browser speech recognition / demo readback. */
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

function detectInitialSpokenLanguage(): SpokenLanguageSetting {
  try {
    const saved = localStorage.getItem(STORAGE_SPOKEN_LANG_KEY);
    if (saved === 'auto' || CONCRETE_ASR_LANGUAGES.includes(saved as BroadcastAsrLanguage)) {
      return saved as SpokenLanguageSetting;
    }
    const legacy = localStorage.getItem(STORAGE_ASR_LANG_KEY);
    if (CONCRETE_ASR_LANGUAGES.includes(legacy as BroadcastAsrLanguage)) {
      return legacy as BroadcastAsrLanguage;
    }
  } catch {
    // Ignore storage errors
  }
  return 'auto';
}

function detectInitialTranscriptLanguage(): TranscriptLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_TRANSCRIPT_LANG_KEY);
    if (TRANSCRIPT_LANGUAGES.includes(saved as TranscriptLanguage)) {
      return saved as TranscriptLanguage;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [uiLanguage, setUiLanguageState] = useState<UiLanguage>(detectInitialUiLanguage);
  const [spokenLanguage, setSpokenLanguageState] =
    useState<SpokenLanguageSetting>(detectInitialSpokenLanguage);
  const [transcriptLanguage, setTranscriptLanguageState] =
    useState<TranscriptLanguage>(detectInitialTranscriptLanguage);

  const setUiLanguage = (lang: UiLanguage) => {
    setUiLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_UI_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  };

  const setSpokenLanguage = (lang: SpokenLanguageSetting) => {
    setSpokenLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_SPOKEN_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  };

  const setTranscriptLanguage = (lang: TranscriptLanguage) => {
    setTranscriptLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_TRANSCRIPT_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  };

  const setAsrLanguage = (lang: BroadcastAsrLanguage) => setSpokenLanguage(lang);

  // Browser Web Speech API cannot recognise "auto"; use English for that path
  // while uploaded media continues to benefit from Whisper detection.
  const asrLanguage: BroadcastAsrLanguage =
    spokenLanguage === 'auto' ? 'en-IN' : spokenLanguage;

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
        spokenLanguage,
        setSpokenLanguage,
        transcriptLanguage,
        setTranscriptLanguage,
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
