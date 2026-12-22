import React from 'react';
import { motion } from 'framer-motion';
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
  Mic,
  Pill,
  Scale,
  Settings,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppFooter } from '@/components/common/AppFooter';
import { AppHeader } from '@/components/common/AppHeader';
import {
  AnimatedCounter,
  AnimatedPage,
  AnimatedSection,
  FamilyCareIllustration,
  FloatingBackdrop,
} from '@/components/common/MotionPrimitives';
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
  const upcomingMeds = state.medicines.filter(
    (m) => m.status === 'due_soon' || m.status === 'upcoming'
  );
  const recentNotifications = state.notifications
    .filter((n) => n.targetRoles.includes('elderly'))
    .slice(0, 3);

  const dashboardVoiceSummary = [
    `${greetingText} ${displayName}. ${t('home.welcomeSub')}`,
    upcomingMeds.length
      ? `${t('home.upcomingReminders')}: ${upcomingMeds
          .map((m) => `${m.timeLabel} ${m.name}`)
          .join(', ')}`
      : t('home.todaysMedicines'),
    latestHealth
      ? `${t('home.heartRate')} ${latestHealth.heartRate}, ${t('home.bloodPressure')} ${latestHealth.systolicBp}/${latestHealth.diastolicBp}`
      : '',
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingBackdrop />
      <AppHeader />

      <AnimatedPage className="flex-1">
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
          {/* HUGE EMERGENCY SOS BUTTON — Always Immediately Visible Above the Fold */}
          <AnimatedSection delay={0.02}>
            <SosSection />
          </AnimatedSection>

          {/* Friendly Welcome Banner */}
          <AnimatedSection delay={0.06}>
            <section className="cs-hc-surface rounded-3xl border-2 border-purple-200/80 bg-gradient-to-r from-[#EDE9FE]/90 via-white/95 to-[#CCFBF1]/90 p-6 sm:p-8 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="space-y-2 flex-1 min-w-[240px]">
                  <h1 className="cs-heading font-black text-[#0F172A]">
                    {greetingText} {displayName}
                  </h1>
                  <p className="cs-lg font-semibold text-slate-700 cs-hc-muted">
                    {t('home.welcomeSub')}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <SpeakButton
                      id="welcome-greeting"
                      text={dashboardVoiceSummary}
                      label={t('home.readDashboard')}
                    />
                    <Button asChild variant="outline" className="border-purple-300 bg-white">
                      <Link to="/elderly/assistant">
                        <Mic className="h-5 w-5 text-[#7C3AED]" />
                        <span>{t('home.voiceShortcut')}</span>
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="hidden md:block w-44 shrink-0">
                  <FamilyCareIllustration />
                </div>
              </div>
            </section>
          </AnimatedSection>

          {/* Today's Medicines & Upcoming Reminders */}
          <AnimatedSection delay={0.1}>
            <Card className="border-teal-200 bg-gradient-to-br from-white via-[#F0FDFA]/70 to-[#E0F2FE]/50">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#0284C7] text-white shadow-sm">
                    <Pill className="h-7 w-7" />
                  </div>
                  <div>
                    <CardTitle>{t('home.todaysMedicines')}</CardTitle>
                    <p className="cs-sm font-semibold text-[#0F766E]">
                      {t('home.upcomingReminders')}: {upcomingMeds.length}
                    </p>
                  </div>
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
                  <motion.div
                    key={med.id}
                    layout
                    whileHover={{ scale: 1.005 }}
                    className={`cs-hc-surface flex flex-col gap-4 rounded-2xl border-2 p-5 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                      med.status === 'taken'
                        ? 'border-emerald-300 bg-emerald-50/70'
                        : med.status === 'missed'
                          ? 'border-red-300 bg-rose-50/80'
                          : med.status === 'due_soon'
                            ? 'border-amber-300 bg-amber-50/70'
                            : 'border-sky-200 bg-white/95'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#E0F2FE] px-3.5 py-1 cs-body font-extrabold text-[#0369A1]">
                          <Clock className="h-5 w-5" />
                          {med.timeLabel}
                        </span>
                        {getStatusBadge(med.status, t)}
                      </div>
                      <h3 className="cs-lg font-extrabold text-[#0F172A]">{med.name}</h3>
                      <p className="cs-body text-slate-700 cs-hc-muted">{med.dosage}</p>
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
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </AnimatedSection>

          {/* Colourful Quick-Access Cards */}
          <AnimatedSection delay={0.14}>
            <section aria-label="Quick Actions" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/elderly/health"
                  className="cs-hc-surface flex min-h-[146px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-teal-300 bg-gradient-to-br from-[#CCFBF1] via-white to-[#DCFCE7] p-6 text-center shadow-md transition"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#16A34A] text-white shadow">
                    <HeartPulse className="h-9 w-9" />
                  </div>
                  <span className="cs-lg font-extrabold text-[#0F172A]">
                    {t('home.quickMyHealth')}
                  </span>
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/elderly/assistant"
                  className="cs-hc-surface flex min-h-[146px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-purple-300 bg-gradient-to-br from-[#EDE9FE] via-white to-[#E0F2FE] p-6 text-center shadow-md transition"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#0284C7] text-white shadow">
                    <MessageCircleHeart className="h-9 w-9" />
                  </div>
                  <span className="cs-lg font-extrabold text-[#0F172A]">
                    {t('home.quickAskCareSync')}
                  </span>
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/elderly/location"
                  className="cs-hc-surface flex min-h-[146px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-orange-300 bg-gradient-to-br from-[#FFEDD5] via-white to-[#FFF1F2] p-6 text-center shadow-md transition"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#F43F5E] text-white shadow">
                    <MapPin className="h-9 w-9" />
                  </div>
                  <span className="cs-lg font-extrabold text-[#0F172A]">
                    {t('home.quickMyLocation')}
                  </span>
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/elderly/family"
                  className="cs-hc-surface flex min-h-[146px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-[#DCFCE7] via-white to-[#CCFBF1] p-6 text-center shadow-md transition"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#0D9488] text-white shadow">
                    <Users className="h-9 w-9" />
                  </div>
                  <span className="cs-lg font-extrabold text-[#0F172A]">
                    {t('home.quickMyFamily')}
                  </span>
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/settings"
                  className="cs-hc-surface flex min-h-[146px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-sky-300 bg-gradient-to-br from-[#E0F2FE] via-white to-[#EDE9FE] p-6 text-center shadow-md transition"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#7C3AED] text-white shadow">
                    <Settings className="h-9 w-9" />
                  </div>
                  <span className="cs-lg font-extrabold text-[#0F172A]">
                    {t('home.accessibilityShortcut')}
                  </span>
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/elderly/medicines"
                  className="cs-hc-surface flex min-h-[146px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-rose-300 bg-gradient-to-br from-[#FFF1F2] via-white to-[#EDE9FE] p-6 text-center shadow-md transition"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F43F5E] to-[#7C3AED] text-white shadow">
                    <Pill className="h-9 w-9" />
                  </div>
                  <span className="cs-lg font-extrabold text-[#0F172A]">{t('med.title')}</span>
                </Link>
              </motion.div>
            </section>
          </AnimatedSection>

          {/* Health Overview Card with Animated Counters */}
          {latestHealth && (
            <AnimatedSection delay={0.18}>
              <Card className="border-sky-200 bg-gradient-to-br from-white via-[#E0F2FE]/45 to-[#EDE9FE]/40">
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
                  <div className="cs-hc-surface rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-[#FFF1F2] to-white p-5">
                    <div className="flex items-center gap-2 text-[#DC2626] font-bold cs-body">
                      <HeartPulse className="h-6 w-6" />
                      <span>{t('home.heartRate')}</span>
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#0F172A]">
                      <AnimatedCounter value={latestHealth.heartRate} />{' '}
                      <span className="cs-sm font-semibold text-slate-600">
                        {t('health.heartRateUnit')}
                      </span>
                    </p>
                  </div>

                  <div className="cs-hc-surface rounded-2xl border-2 border-teal-200 bg-gradient-to-br from-[#CCFBF1]/70 to-white p-5">
                    <div className="flex items-center gap-2 text-[#0F766E] font-bold cs-body">
                      <Activity className="h-6 w-6" />
                      <span>{t('home.bloodPressure')}</span>
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#0F172A]">
                      <AnimatedCounter value={latestHealth.systolicBp} />/
                      <AnimatedCounter value={latestHealth.diastolicBp} />{' '}
                      <span className="cs-sm font-semibold text-slate-600">
                        {t('health.bpUnit')}
                      </span>
                    </p>
                  </div>

                  <div className="cs-hc-surface rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-[#E0F2FE] to-white p-5">
                    <div className="flex items-center gap-2 text-[#0369A1] font-bold cs-body">
                      <Droplets className="h-6 w-6" />
                      <span>{t('home.bloodSugar')}</span>
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#0F172A]">
                      <AnimatedCounter value={latestHealth.bloodSugar} />{' '}
                      <span className="cs-sm font-semibold text-slate-600">
                        {t('health.sugarUnit')}
                      </span>
                    </p>
                  </div>

                  <div className="cs-hc-surface rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-[#DCFCE7] to-white p-5">
                    <div className="flex items-center gap-2 text-[#16A34A] font-bold cs-body">
                      <Scale className="h-6 w-6" />
                      <span>{t('home.weight')}</span>
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#0F172A]">
                      <AnimatedCounter value={latestHealth.weight} decimals={1} />{' '}
                      <span className="cs-sm font-semibold text-slate-600">
                        {t('health.weightUnit')}
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          )}

          {/* Family & Location Summary Row */}
          <AnimatedSection delay={0.2}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Card className="border-emerald-200 bg-gradient-to-br from-[#DCFCE7]/50 via-white to-[#CCFBF1]/40">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-7 w-7 text-[#16A34A]" />
                    <span>{t('home.familyConnectionCard')}</span>
                  </CardTitle>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/elderly/family">{t('home.quickMyFamily')}</Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="cs-body font-bold text-[#0F172A]">
                    {state.caregivers.map((c) => `${c.name} (${c.relation})`).join(' • ')}
                  </p>
                  <p className="cs-sm font-semibold text-[#0F766E]">
                    {t('family.inviteCodeLabel')}: {state.elderlyUser.familyCode}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-gradient-to-br from-[#FFEDD5]/60 via-white to-[#FFF1F2]/50">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-7 w-7 text-amber-700" />
                    <span>{t('home.locationSharingStatus')}</span>
                  </CardTitle>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/elderly/location">{t('home.quickMyLocation')}</Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Badge
                    variant={
                      state.location.status === 'available'
                        ? 'success'
                        : state.location.status === 'manual'
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {state.location.status === 'available'
                      ? t('loc.statusAvailable')
                      : state.location.status === 'manual'
                        ? t('loc.statusManual')
                        : t('loc.statusUnavailable')}
                  </Badge>
                  <p className="cs-sm text-slate-700 cs-hc-muted">
                    {state.location.latitude !== null
                      ? `${state.location.latitude}, ${state.location.longitude}`
                      : state.location.manualAddress || t('loc.statusUnavailable')}
                  </p>
                </CardContent>
              </Card>
            </div>
          </AnimatedSection>

          {/* Recent Notifications */}
          <AnimatedSection delay={0.22}>
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Bell className="h-7 w-7 text-[#7C3AED]" />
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
                    className="cs-hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-100 bg-gradient-to-r from-[#F8FAFC] to-[#F5F3FF]/60 p-4"
                  >
                    <div>
                      <p className="cs-body font-bold text-[#0F172A]">
                        {item.titleKey
                          ? t(item.titleKey as TranslationKey, item.params)
                          : item.customTitle}
                      </p>
                      <p className="cs-sm text-slate-700 cs-hc-muted">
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
          </AnimatedSection>

          {/* Bottom Information Bar */}
          <section className="cs-hc-surface flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-purple-300 bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#7C3AED] px-6 py-5 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <Sparkles className="h-7 w-7 text-[#CCFBF1] shrink-0" />
              <p className="cs-lg font-extrabold">{t('home.bottomReminder')}</p>
            </div>
            <SpeakButton
              id="bottom-reminder"
              text={t('home.bottomReminder')}
              className="border-white bg-white text-[#0F766E] hover:bg-[#CCFBF1]"
            />
          </section>
        </main>
      </AnimatedPage>

      <AppFooter />
    </div>
  );
};
