import React from 'react';
import {
  Globe,
  HeartHandshake,
  Pill,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AppHeader } from '@/components/common/AppHeader';
import { SpeakButton } from '@/components/common/SpeakButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

export const LandingPage: React.FC = () => {
  const { loginAsDemo, currentUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleDemo = (role: 'elderly' | 'caregiver') => {
    loginAsDemo(role);
    navigate(role === 'elderly' ? '/elderly' : '/caregiver');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-10">
        {/* Hero Card */}
        <section className="rounded-3xl border-2 border-[#0F766E]/25 bg-gradient-to-br from-[#CCFBF1]/70 via-white to-[#E0F2FE]/80 p-6 sm:p-10 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 cs-sm font-bold text-[#0F766E] border border-[#0F766E]/25 shadow-sm">
                <HeartHandshake className="h-5 w-5" />
                <span>{t('app.tagline')}</span>
              </div>

              <h1 className="cs-heading font-extrabold text-[#0F172A]">
                {t('landing.heroTitle')}
              </h1>

              <p className="cs-lg text-slate-700">{t('landing.heroSubtitle')}</p>
            </div>

            <SpeakButton
              id="landing-hero"
              text={`${t('landing.heroTitle')}. ${t('landing.heroSubtitle')}`}
            />
          </div>

          {/* 1-Tap Demo Buttons + Auth */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Button
              size="lg"
              variant="default"
              onClick={() => handleDemo('elderly')}
              className="w-full justify-center gap-3 text-center"
            >
              <UserCheck className="h-7 w-7 shrink-0" />
              <span>{t('landing.tryElderlyDemo')}</span>
            </Button>

            <Button
              size="lg"
              variant="secondary"
              onClick={() => handleDemo('caregiver')}
              className="w-full justify-center gap-3 text-center"
            >
              <Users className="h-7 w-7 shrink-0 text-[#0F766E]" />
              <span>{t('landing.tryCaregiverDemo')}</span>
            </Button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            {currentUser ? (
              <Button
                variant="tealSoft"
                onClick={() =>
                  navigate(currentUser.role === 'elderly' ? '/elderly' : '/caregiver')
                }
              >
                {t('common.backHome')} ({currentUser.name})
              </Button>
            ) : (
              <>
                <Button asChild variant="outline">
                  <Link to="/login">{t('landing.signIn')}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/register">{t('landing.createAccount')}</Link>
                </Button>
              </>
            )}
          </div>

          <p className="mt-6 rounded-2xl border border-slate-300 bg-white/85 px-4 py-3 cs-sm text-slate-700">
            {t('landing.demoNote')}
          </p>
        </section>

        {/* Feature Highlights */}
        <section className="grid gap-6 sm:grid-cols-2">
          <Card className="border-red-200 bg-white">
            <CardContent className="flex items-start gap-4 p-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-[#DC2626]">
                <ShieldAlert className="h-9 w-9" />
              </div>
              <div className="space-y-1">
                <h2 className="cs-subheading font-bold">{t('landing.featureSosTitle')}</h2>
                <p className="cs-body text-slate-700">{t('landing.featureSosDesc')}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-start gap-4 p-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
                <Pill className="h-9 w-9" />
              </div>
              <div className="space-y-1">
                <h2 className="cs-subheading font-bold">{t('landing.featureMedTitle')}</h2>
                <p className="cs-body text-slate-700">{t('landing.featureMedDesc')}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-start gap-4 p-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0369A1]">
                <Globe className="h-9 w-9" />
              </div>
              <div className="space-y-1">
                <h2 className="cs-subheading font-bold">{t('landing.featureLangTitle')}</h2>
                <p className="cs-body text-slate-700">{t('landing.featureLangDesc')}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-start gap-4 p-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-[#16A34A]">
                <Sparkles className="h-9 w-9" />
              </div>
              <div className="space-y-1">
                <h2 className="cs-subheading font-bold">{t('landing.featureCareTitle')}</h2>
                <p className="cs-body text-slate-700">{t('landing.featureCareDesc')}</p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
};
