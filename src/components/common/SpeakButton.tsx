import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface SpeakButtonProps {
  text: string;
  id: string;
  className?: string;
  label?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({ text, id, className, label }) => {
  const { ttsEnabled, speak, stopSpeaking, isSpeaking, speakingId } = useAccessibility();
  const { t } = useLanguage();

  if (!ttsEnabled) return null;

  const active = isSpeaking && speakingId === id;

  return (
    <button
      type="button"
      onClick={() => (active ? stopSpeaking() : speak(text, id))}
      aria-label={active ? t('common.stopListening') : t('common.listen')}
      className={cn(
        'inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-2 px-4 py-2 font-bold cs-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F766E]/40',
        active
          ? 'border-[#0F766E] bg-[#0F766E] text-white'
          : 'border-[#0F766E]/35 bg-[#E0F2FE] text-[#0F766E] hover:bg-[#CCFBF1]',
        className
      )}
    >
      {active ? <VolumeX className="h-6 w-6 shrink-0" /> : <Volume2 className="h-6 w-6 shrink-0" />}
      <span>{active ? t('common.stopListening') : label ?? t('common.listen')}</span>
    </button>
  );
};
