import React from 'react';
import {
  Activity,
  Bell,
  Check,
  ChevronRight,
  Clock,
  Droplets,
  HeartPulse,
  MapPin,
  MessageCircleHeart,
  Pill,
  Scale,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppHeader } from '@/components/common/AppHeader';
import { SpeakButton } from '@/components/common/SpeakButton';
import { SosSection } from '@/components/elderly/SosSection';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useCareSync } from '@/contexts/CareSyncContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { TranslationKey } from '@/i18n/translations';
import { formatDateTime } from '@/lib/utils';
import { MedicineStatus } from '@/types/caresync';

function getGreetingKey(): 'home.greetingMorning' | 'home.greetingAfternoon' | 'home.greetingEvening' {
  const hour = new Date().getHours();
  if (hour < 12) return 'home.greetingMorning';
  if (hour < 17) return 'home.greetingAfternoon';
  return 'home.greetingEvening';
}

function getStatusBadge(status: MedicineStatus, t: (k: TranslationKey) => string) {
  switch (status) {
    case 'taken':
      return <Badge variant="success">{t('home.statusTaken')}</Badge>;
    case 'due_soon':
      return <Badge variant="warning">{t('home.statusDueSoon')}</Badge>;
    case 'missed':
      return <Badge variant="danger">{t('home.statusMissed')}</Badge>;
    default:
      return <Badge variant="info">{t('home.statusUpcoming')}</Badge>;
  }
}

export const ElderlyHomePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { state, markMedicineStatus } = useCareSync();
  const { t } = useLanguage();

  const greetingText = t(getGreetingKey());
  const displayName = currentUser?.name || state.elderlyUser.name;
  const latestHealth = state.healthReadings[state.healthReadings.length - 1];
  const recentNotifications = state.notifications
    .filter((n) => n.targetRoles.includes('elderly'))
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-10">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-3xl border-2 border-[#0F766E]/25 bg-gradient-to-r from-[#CCFBF1]/80 via-white to-[#E0F2FE]/80 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="cs-heading font-extrabold text-[#0F172A]">
                {greetingText} {displayName}
              </h1>
              <p className="cs-lg font-medium text-slate-700">{t('home.welcomeSub')}</p>
            </div>

            <SpeakButton
              id="welcome-greeting"
              text={`${greetingText} ${displayName}. ${t('home.welcomeSub')}`}
            />
          </div>
        </section>

        {/* HUGE EMERGENCY SOS BUTTON */}
        <SosSection />

        {/* Today's Medicines */}
        <Card className="border-[#0F766E]/25">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
                <Pill className="h-7 w-7" />
              </div>
              <CardTitle>{t('home.todaysMedicines')}</CardTitle>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SpeakButton
                id="todays-medicines-speak"
                text={state.medicines
                  .map((m) => `${m.timeLabel}, ${m.name}, ${m.dosage}`)
                  .join('. ')}
              />
              <Button asChild variant="tealSoft" size="sm">
                <Link to="/elderly/medicines">
                  <span>{t('home.manageMedicines')}</span>
                  <ChevronRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {state.medicines.map((med) => (
              <div
                key={med.id}
                className="flex flex-col gap-4 rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#E0F2FE] px-3 py-1 cs-body font-extrabold text-[#0369A1]">
                      <Clock className="h-5 w-5" />
                      {med.timeLabel}
                    </span>
                    {getStatusBadge(med.status, t)}
                  </div>
                  <h3 className="cs-lg font-extrabold text-[#0F172A]">{med.name}</h3>
                  <p className="cs-body text-slate-700">{med.dosage}</p>
                </div>

                <div className="flex flex-wrap gap-3 sm:shrink-0">
                  <Button
                    variant={med.status === 'taken' ? 'success' : 'outline'}
                    onClick={() => markMedicineStatus(med.id, 'taken', displayName)}
                    className="min-w-[140px] flex-1 sm:flex-initial"
                  >
                    <Check className="h-6 w-6" />
                    <span>{t('home.taken')}</span>
                  </Button>
                  <Button
                    variant={med.status === 'missed' ? 'destructive' : 'outline'}
                    onClick={() => markMedicineStatus(med.id, 'missed', displayName)}
                    className="min-w-[140px] flex-1 sm:flex-initial"
                  >
                    <XCircle className="h-6 w-6" />
                    <span>{t('home.missed')}</span>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Four Quick-Access Cards */}
        <section aria-label="Quick Actions" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/elderly/health"
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-[#0F766E]/30 bg-white p-6 text-center shadow-sm transition hover:bg-[#CCFBF1]/50"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
              <HeartPulse className="h-9 w-9" />
            </div>
            <span className="cs-lg font-extrabold text-[#0F172A]">{t('home.quickMyHealth')}</span>
          </Link>

          <Link
            to="/elderly/assistant"
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-[#0369A1]/30 bg-white p-6 text-center shadow-sm transition hover:bg-[#E0F2FE]/70"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0369A1]">
              <MessageCircleHeart className="h-9 w-9" />
            </div>
            <span className="cs-lg font-extrabold text-[#0F172A]">
              {t('home.quickAskCareSync')}
            </span>
          </Link>

          <Link
            to="/elderly/location"
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-amber-400/50 bg-white p-6 text-center shadow-sm transition hover:bg-amber-50"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <MapPin className="h-9 w-9" />
            </div>
            <span className="cs-lg font-extrabold text-[#0F172A]">{t('home.quickMyLocation')}</span>
          </Link>

          <Link
            to="/elderly/family"
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-green-600/30 bg-white p-6 text-center shadow-sm transition hover:bg-green-50"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-[#16A34A]">
              <Users className="h-9 w-9" />
            </div>
            <span className="cs-lg font-extrabold text-[#0F172A]">{t('home.quickMyFamily')}</span>
          </Link>
        </section>

        {/* Health Status Card */}
        {latestHealth && (
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <CardTitle>{t('home.healthStatusTitle')}</CardTitle>
                <Badge variant="info">
                  {latestHealth.source === 'demo_seed'
                    ? t('common.demoBadge')
                    : t('common.userRecordedBadge')}
                </Badge>
              </div>
              <Button asChild variant="tealSoft" size="sm">
                <Link to="/elderly/health">{t('home.viewHealthCharts')}</Link>
              </Button>
            </CardHeader>

            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5">
                <div className="flex items-center gap-2 text-[#DC2626] font-bold cs-body">
                  <HeartPulse className="h-6 w-6" />
                  <span>{t('home.heartRate')}</span>
                </div>
                <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                  {latestHealth.heartRate}{' '}
                  <span className="cs-sm font-semibold text-slate-600">
                    {t('health.heartRateUnit')}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5">
                <div className="flex items-center gap-2 text-[#0F766E] font-bold cs-body">
                  <Activity className="h-6 w-6" />
                  <span>{t('home.bloodPressure')}</span>
                </div>
                <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                  {latestHealth.systolicBp}/{latestHealth.diastolicBp}{' '}
                  <span className="cs-sm font-semibold text-slate-600">{t('health.bpUnit')}</span>
                </p>
              </div>

              <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5">
                <div className="flex items-center gap-2 text-[#0369A1] font-bold cs-body">
                  <Droplets className="h-6 w-6" />
                  <span>{t('home.bloodSugar')}</span>
                </div>
                <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                  {latestHealth.bloodSugar}{' '}
                  <span className="cs-sm font-semibold text-slate-600">
                    {t('health.sugarUnit')}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5">
                <div className="flex items-center gap-2 text-[#16A34A] font-bold cs-body">
                  <Scale className="h-6 w-6" />
                  <span>{t('home.weight')}</span>
                </div>
                <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                  {latestHealth.weight}{' '}
                  <span className="cs-sm font-semibold text-slate-600">
                    {t('health.weightUnit')}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Notifications */}
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell className="h-7 w-7 text-[#0F766E]" />
              <CardTitle>{t('home.recentNotifications')}</CardTitle>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/notifications">{t('home.viewAllNotifications')}</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentNotifications.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
              >
                <div>
                  <p className="cs-body font-bold text-[#0F172A]">
                    {item.titleKey
                      ? t(item.titleKey as TranslationKey, item.params)
                      : item.customTitle}
                  </p>
                  <p className="cs-sm text-slate-700">
                    {item.messageKey
                      ? t(item.messageKey as TranslationKey, item.params)
                      : item.customMessage}
                  </p>
                </div>
                <span className="cs-sm text-slate-500">{formatDateTime(item.timestamp)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Bottom Information Bar */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[#0F766E]/30 bg-[#0F766E] px-6 py-5 text-white shadow-md">
          <div className="flex items-center gap-3">
            <Sparkles className="h-7 w-7 text-[#CCFBF1] shrink-0" />
            <p className="cs-lg font-bold">{t('home.bottomReminder')}</p>
          </div>
          <SpeakButton
            id="bottom-reminder"
            text={t('home.bottomReminder')}
            className="border-white bg-white text-[#0F766E] hover:bg-[#CCFBF1]"
          />
        </section>
      </main>
    </div>
  );
};
