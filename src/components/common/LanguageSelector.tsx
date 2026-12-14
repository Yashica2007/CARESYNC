import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LANGUAGE_OPTIONS } from '@/i18n/translations';
import { LanguageCode } from '@/types/caresync';

interface LanguageSelectorProps {
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false }) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="caresync-language-select" className="sr-only">
        {t('common.language')}
      </label>
      <div className="relative flex items-center">
        <Globe
          className="pointer-events-none absolute left-3.5 h-6 w-6 text-[#0F766E]"
          aria-hidden="true"
        />
        <select
          id="caresync-language-select"
          aria-label={t('common.language')}
          value={language}
          onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          className={`min-h-[54px] cursor-pointer appearance-none rounded-2xl border-2 border-[#0F766E]/40 bg-white pl-12 pr-9 font-bold text-[#0F172A] shadow-sm transition hover:border-[#0F766E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F766E]/30 ${
            compact ? 'cs-body' : 'cs-lg'
          }`}
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.nativeName} ({opt.englishName})
            </option>
          ))}
        </select>
        <span
          className="pointer-events-none absolute right-3 text-slate-600 font-bold"
          aria-hidden="true"
        >
          ▾
        </span>
      </div>
    </div>
  );
};
