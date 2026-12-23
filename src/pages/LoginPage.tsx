import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, UserCheck, Users } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppFooter } from '@/components/common/AppFooter';
import { AppHeader } from '@/components/common/AppHeader';
import { AnimatedPage, FloatingBackdrop } from '@/components/common/MotionPrimitives';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { UserRole } from '@/types/caresync';

export const LoginPage: React.FC = () => {
  const { currentUser, loginWithCredentials, loginAsDemo } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('elderly');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [verifiedBanner, setVerifiedBanner] = useState(false);

  // If Supabase redirected directly to /login with callback tokens or errors, handle cleanly
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const hashRaw = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash;
    const hashParams = new URLSearchParams(hashRaw);

    if (
      searchParams.get('code') ||
      searchParams.get('token_hash') ||
      hashParams.get('access_token')
    ) {
      navigate(`/auth/callback${location.search}${location.hash}`, { replace: true });
      return;
    }

    const errParam = searchParams.get('error') || hashParams.get('error');
    const errCode = searchParams.get('error_code') || hashParams.get('error_code');
    const errDesc =
      searchParams.get('error_description') || hashParams.get('error_description');

    if (errParam || errCode) {
      const desc = errDesc ? decodeURIComponent(errDesc.replace(/\+/g, ' ')) : '';
      if (errCode === 'otp_expired' || desc.toLowerCase().includes('expired')) {
        setError(t('auth.verificationExpiredBody'));
      } else {
        setError(desc || t('auth.verificationFailedBody'));
      }
      return;
    }

    if (searchParams.get('verified') === '1') {
      setVerifiedBanner(true);
    }
  }, [location.hash, location.search, navigate, t]);

  // If a real verified Supabase user is already signed in, take them to their dashboard
  useEffect(() => {
    if (currentUser && !currentUser.isDemo) {
      navigate(currentUser.role === 'elderly' ? '/elderly' : '/caregiver', { replace: true });
    }
  }, [currentUser, navigate]);

  const mapAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw === 'EMAIL_NOT_CONFIRMED' || raw.toLowerCase().includes('email not confirmed')) {
      return t('auth.emailNotConfirmed');
    }
    if (raw.startsWith('ROLE_MISMATCH:')) {
      const actual = raw.split(':')[1] as UserRole;
      const roleLabel = actual === 'elderly' ? t('auth.roleElderly') : t('auth.roleCaregiver');
      return t('auth.roleMismatch', { actualRole: roleLabel });
    }
    return raw;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || password.trim().length < 6) {
      setError(t('auth.invalidError'));
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const profile = await loginWithCredentials(email, password, role);
      showToast(t('auth.loginTitle'), 'success', profile.name || profile.email);
      navigate(profile.role === 'elderly' ? '/elderly' : '/caregiver');
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (demoRole: UserRole) => {
    setError('');
    setSubmitting(true);
    try {
      const profile = await loginAsDemo(demoRole);
      navigate(profile.role === 'elderly' ? '/elderly' : '/caregiver');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingBackdrop />
      <AppHeader />

      <AnimatedPage className="flex-1">
        <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 space-y-6">
          <Link
            to="/"
            className="cs-hc-surface inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-2 border-purple-200 bg-white px-5 py-2.5 cs-body font-bold text-[#0F172A] shadow-sm hover:bg-[#EDE9FE]"
          >
            <ArrowLeft className="h-6 w-6" />
            <span>{t('common.backHome')}</span>
          </Link>

          <Card className="border-purple-200 bg-gradient-to-br from-white via-[#F5F3FF]/60 to-[#CCFBF1]/40">
            <CardHeader>
              <CardTitle className="cs-heading">{t('auth.loginTitle')}</CardTitle>
              <p className="cs-body text-slate-600 cs-hc-muted">{t('auth.loginSubtitle')}</p>
            </CardHeader>

            <CardContent className="space-y-6">
              {verifiedBanner && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-2xl border-2 border-[#16A34A] bg-emerald-50 p-4 cs-body font-bold text-[#15803D]"
                >
                  <CheckCircle2 className="h-6 w-6 shrink-0 mt-0.5" />
                  <span>{t('auth.verifiedSignInBanner')}</span>
                </div>
              )}

              <div className="rounded-2xl border border-[#0F766E]/30 bg-[#CCFBF1]/55 p-4 cs-sm font-medium text-[#0F172A] cs-hc-surface">
                {t('auth.supabaseBanner')}
              </div>

              <div className="space-y-3">
                <p className="cs-body font-bold">{t('auth.selectRole')}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setRole('elderly')}
                    className={`flex min-h-[90px] flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                      role === 'elderly'
                        ? 'border-[#0F766E] bg-gradient-to-br from-[#CCFBF1] to-[#E0F2FE] shadow-sm'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-extrabold cs-lg text-[#0F766E]">
                      <UserCheck className="h-6 w-6" />
                      <span>{t('auth.roleElderly')}</span>
                    </div>
                    <span className="cs-sm text-slate-700">{t('auth.roleElderlyDesc')}</span>
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setRole('caregiver')}
                    className={`flex min-h-[90px] flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                      role === 'caregiver'
                        ? 'border-[#7C3AED] bg-gradient-to-br from-[#EDE9FE] to-[#E0F2FE] shadow-sm'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-extrabold cs-lg text-[#5B21B6]">
                      <Users className="h-6 w-6" />
                      <span>{t('auth.roleCaregiver')}</span>
                    </div>
                    <span className="cs-sm text-slate-700">{t('auth.roleCaregiverDesc')}</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="mb-1.5 block cs-body font-bold">
                    {t('auth.email')}
                  </label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="mb-1.5 block cs-body font-bold">
                    {t('auth.password')}
                  </label>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-xl bg-red-50 p-3 cs-sm font-bold text-[#DC2626]">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-[#0F766E] to-[#7C3AED] text-white"
                  size="lg"
                >
                  {submitting && <Loader2 className="h-6 w-6 animate-spin" />}
                  <span>{submitting ? t('auth.signingIn') : t('auth.submitLogin')}</span>
                </Button>
              </form>

              <div className="grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-2">
                <Button
                  variant="tealSoft"
                  disabled={submitting}
                  onClick={() => void handleQuickDemo('elderly')}
                >
                  {t('landing.tryElderlyDemo')}
                </Button>
                <Button
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => void handleQuickDemo('caregiver')}
                >
                  {t('landing.tryCaregiverDemo')}
                </Button>
              </div>

              <p className="text-center cs-body text-slate-700">
                {t('auth.noAccount')}{' '}
                <Link to="/register" className="font-extrabold text-[#7C3AED] underline">
                  {t('landing.createAccount')}
                </Link>
              </p>
            </CardContent>
          </Card>
        </main>
      </AnimatedPage>

      <AppFooter />
    </div>
  );
};
