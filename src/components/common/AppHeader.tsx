import React from 'react';
import { Bell, HeartHandshake, LogOut, Settings, ShieldCheck, UserCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCareSync } from '@/contexts/CareSyncContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { TextSizeControls } from './TextSizeControls';

export const AppHeader: React.FC = () => {
  const { currentUser, logout, loginAsDemo } = useAuth();
  const { state } = useCareSync();
  const { t } = useLanguage();
  const { ttsFallbackNotice, clearTtsFallbackNotice } = useAccessibility();
  const navigate = useNavigate();

  const unreadCount = currentUser
    ? state.notifications.filter(
        (n) => !n.read && n.targetRoles.includes(currentUser.role)
      ).length
    : 0;

  const homePath = currentUser
    ? currentUser.role === 'elderly'
      ? '/elderly'
      : '/caregiver'
    : '/';

  const handleSwitchRole = () => {
    if (!currentUser) return;
    const nextRole = currentUser.role === 'elderly' ? 'caregiver' : 'elderly';
    loginAsDemo(nextRole);
    navigate(nextRole === 'elderly' ? '/elderly' : '/caregiver');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={homePath}
            className="flex items-center gap-3 rounded-2xl p-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F766E]/40"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F766E] text-white shadow-sm">
              <HeartHandshake className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F766E]">
                  {t('app.name')}
                </span>
                <ShieldCheck className="h-6 w-6 text-[#16A34A]" aria-hidden="true" />
              </div>
              <p className="cs-sm font-semibold text-slate-600">{t('app.tagline')}</p>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <LanguageSelector compact />
            <TextSizeControls />
          </div>
        </div>

        {currentUser && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
            <div className="flex items-center gap-2.5">
              <UserCircle2 className="h-7 w-7 text-[#0F766E]" />
              <span className="cs-body font-bold text-[#0F172A]">{currentUser.name}</span>
              <span className="rounded-full bg-[#CCFBF1] px-3 py-0.5 cs-sm font-bold text-[#0F766E]">
                {currentUser.role === 'elderly' ? t('auth.roleElderly') : t('auth.roleCaregiver')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/notifications"
                className="relative inline-flex min-h-[50px] items-center gap-2 rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] px-4 py-2 cs-sm font-bold text-[#0F172A] hover:bg-[#E0F2FE]"
              >
                <Bell className="h-6 w-6 text-[#0F766E]" />
                <span className="hidden sm:inline">{t('common.notifications')}</span>
                {unreadCount > 0 && (
                  <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-full bg-[#DC2626] px-2 text-sm font-extrabold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                to="/settings"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] px-4 py-2 cs-sm font-bold text-[#0F172A] hover:bg-[#CCFBF1]"
              >
                <Settings className="h-6 w-6 text-[#0F766E]" />
                <span className="hidden sm:inline">{t('common.settings')}</span>
              </Link>

              <button
                type="button"
                onClick={handleSwitchRole}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border-2 border-[#0F766E]/30 bg-[#CCFBF1] px-4 py-2 cs-sm font-bold text-[#0F766E] hover:bg-[#99F6E4] cursor-pointer"
              >
                <span>{t('common.switchRole')}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                aria-label={t('common.logout')}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-4 py-2 cs-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="h-5 w-5" />
                <span className="hidden md:inline">{t('common.logout')}</span>
              </button>
            </div>
          </div>
        )}

        {ttsFallbackNotice && (
          <div
            role="status"
            className="mt-3 flex items-center justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2.5 cs-sm font-semibold text-amber-950"
          >
            <span>{ttsFallbackNotice}</span>
            <button
              type="button"
              onClick={clearTtsFallbackNotice}
              className="font-bold underline cursor-pointer"
            >
              {t('common.close')}
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
