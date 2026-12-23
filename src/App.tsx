import React from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { FloatingBackdrop, SkeletonCard } from '@/components/common/MotionPrimitives';
import { NotificationToastStack } from '@/components/common/NotificationToastStack';
import { VoiceControlBar } from '@/components/common/VoiceControlBar';
import { AccessibilityProvider } from '@/contexts/AccessibilityContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { CareSyncProvider } from '@/contexts/CareSyncContext';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AiAssistantPage } from '@/pages/AiAssistantPage';
import { AuthCallbackPage } from '@/pages/AuthCallbackPage';
import { CaregiverDashboardPage } from '@/pages/CaregiverDashboardPage';
import { ElderlyHomePage } from '@/pages/ElderlyHomePage';
import { FamilyPage } from '@/pages/FamilyPage';
import { HealthPage } from '@/pages/HealthPage';
import { LandingPage } from '@/pages/LandingPage';
import { LocationPage } from '@/pages/LocationPage';
import { LoginPage } from '@/pages/LoginPage';
import { MedicinesPage } from '@/pages/MedicinesPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { getInitialCallbackUrl } from '@/lib/supabase';
import { UserRole } from '@/types/caresync';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 text-slate-900">
          <div className="max-w-lg w-full rounded-3xl border-2 border-red-300 bg-white p-8 shadow-lg space-y-4">
            <h1 className="text-2xl font-extrabold text-[#DC2626]">
              CareSync encountered an unexpected error
            </h1>
            <p className="text-lg text-slate-700">{this.state.error.message}</p>
            <a
              href="/"
              className="inline-flex items-center justify-center rounded-2xl bg-[#0F766E] px-6 py-3 font-bold text-white"
            >
              Return Home
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const RoleGuard: React.FC<{ allowedRole?: UserRole; children: React.ReactNode }> = ({
  allowedRole,
  children,
}) => {
  const { currentUser, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6">
        <FloatingBackdrop />
        <div className="w-full max-w-lg space-y-4">
          <div className="cs-glass cs-hc-surface rounded-3xl border-2 border-purple-200 bg-white/85 p-6 text-center shadow-lg">
            <p className="cs-lg font-extrabold text-[#0F766E]">{t('auth.checkingSession')}</p>
          </div>
          <SkeletonCard lines={3} />
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && currentUser.role !== allowedRole) {
    return (
      <Navigate to={currentUser.role === 'elderly' ? '/elderly' : '/caregiver'} replace />
    );
  }
  return <>{children}</>;
};

const RootEntry: React.FC = () => {
  const location = useLocation();
  const initial = getInitialCallbackUrl();
  const effectiveSearch = location.search || initial.search;
  const effectiveHash = location.hash || initial.hash;
  const searchParams = new URLSearchParams(effectiveSearch);
  const hashRaw = effectiveHash.startsWith('#') ? effectiveHash.slice(1) : effectiveHash;
  const hashParams = new URLSearchParams(hashRaw);

  const hasAuthCallbackParams = Boolean(
    searchParams.get('code') ||
      searchParams.get('token_hash') ||
      searchParams.get('error') ||
      hashParams.get('access_token') ||
      hashParams.get('error')
  );

  if (hasAuthCallbackParams) {
    return <Navigate to={`/auth/callback${effectiveSearch}${effectiveHash}`} replace />;
  }

  return <LandingPage />;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={<RootEntry />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />

      <Route
        path="/elderly"
        element={
          <RoleGuard allowedRole="elderly">
            <ElderlyHomePage />
          </RoleGuard>
        }
      />
      <Route
        path="/elderly/medicines"
        element={
          <RoleGuard allowedRole="elderly">
            <MedicinesPage />
          </RoleGuard>
        }
      />
      <Route
        path="/elderly/health"
        element={
          <RoleGuard allowedRole="elderly">
            <HealthPage />
          </RoleGuard>
        }
      />
      <Route
        path="/elderly/assistant"
        element={
          <RoleGuard allowedRole="elderly">
            <AiAssistantPage />
          </RoleGuard>
        }
      />
      <Route
        path="/elderly/location"
        element={
          <RoleGuard allowedRole="elderly">
            <LocationPage />
          </RoleGuard>
        }
      />
      <Route
        path="/elderly/family"
        element={
          <RoleGuard allowedRole="elderly">
            <FamilyPage />
          </RoleGuard>
        }
      />

      <Route
        path="/caregiver"
        element={
          <RoleGuard allowedRole="caregiver">
            <CaregiverDashboardPage />
          </RoleGuard>
        }
      />

      <Route
        path="/notifications"
        element={
          <RoleGuard>
            <NotificationsPage />
          </RoleGuard>
        }
      />
      <Route
        path="/settings"
        element={
          <RoleGuard>
            <SettingsPage />
          </RoleGuard>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export function App() {
  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LanguageProvider>
          <ToastProvider>
            <AccessibilityProvider>
              <AuthProvider>
                <CareSyncProvider>
                  <BrowserRouter>
                    <AnimatedRoutes />
                    <VoiceControlBar />
                    <NotificationToastStack />
                  </BrowserRouter>
                </CareSyncProvider>
              </AuthProvider>
            </AccessibilityProvider>
          </ToastProvider>
        </LanguageProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}

export default App;
