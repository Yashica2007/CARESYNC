import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadTextSize,
  loadTtsEnabled,
  saveTextSize,
  saveTtsEnabled,
} from '@/services/storageService';
import { TextSizeOption } from '@/types/caresync';
import { useLanguage } from './LanguageContext';

interface AccessibilityContextValue {
  textSize: TextSizeOption;
  setTextSize: (size: TextSizeOption) => void;
  ttsEnabled: boolean;
  setTtsEnabled: (enabled: boolean) => void;
  isSpeaking: boolean;
  speakingId: string | null;
  ttsFallbackNotice: string | null;
  clearTtsFallbackNotice: () => void;
  speak: (text: string, id?: string) => void;
  stopSpeaking: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { speechLang, t } = useLanguage();
  const [textSize, setTextSizeState] = useState<TextSizeOption>(() => loadTextSize());
  const [ttsEnabled, setTtsEnabledState] = useState<boolean>(() => loadTtsEnabled());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsFallbackNotice, setTtsFallbackNotice] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
  }, [textSize]);

  const setTextSize = (size: TextSizeOption) => {
    setTextSizeState(size);
    saveTextSize(size);
  };

  const setTtsEnabled = (enabled: boolean) => {
    setTtsEnabledState(enabled);
    saveTtsEnabled(enabled);
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSpeakingId(null);
    }
  };

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (text: string, id?: string) => {
      if (!ttsEnabled) return;
      if (id && speakingId === id && isSpeaking) {
        stopSpeaking();
        return;
      }

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setTtsFallbackNotice(t('common.ttsFallbackNotice'));
        setSpeakingId(id ?? null);
        setIsSpeaking(true);
        setTimeout(() => {
          setIsSpeaking(false);
          setSpeakingId(null);
        }, 3500);
        return;
      }

      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = speechLang.split('-')[0];
      const matchingVoice = voices.find(
        (v) => v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
      );

      if (!matchingVoice && langPrefix !== 'en') {
        setTtsFallbackNotice(t('common.ttsFallbackNotice'));
      } else {
        setTtsFallbackNotice(null);
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = matchingVoice ? matchingVoice.lang : speechLang;
      if (matchingVoice) utterance.voice = matchingVoice;
      utterance.rate = 0.92;
      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingId(id ?? null);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };

      window.speechSynthesis.speak(utterance);
    },
    [ttsEnabled, speakingId, isSpeaking, speechLang, stopSpeaking, t]
  );

  return (
    <AccessibilityContext.Provider
      value={{
        textSize,
        setTextSize,
        ttsEnabled,
        setTtsEnabled,
        isSpeaking,
        speakingId,
        ttsFallbackNotice,
        clearTtsFallbackNotice: () => setTtsFallbackNotice(null),
        speak,
        stopSpeaking,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
}
