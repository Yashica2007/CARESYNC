import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AccessibilityProvider } from '@/contexts/AccessibilityContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { CareSyncProvider } from '@/contexts/CareSyncContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AiAssistantPage } from '@/pages/AiAssistantPage';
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
import { UserRole } from '@/types/caresync';

const RoleGuard: React.FC<{ allowedRole?: UserRole; children: React.ReactNode }> = ({
  allowedRole,
  children,
}) => {
  const { currentUser } = useAuth();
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

export function App() {
  return (
    <LanguageProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <CareSyncProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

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
            </BrowserRouter>
          </CareSyncProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </LanguageProvider>
  );
}

export default App;
