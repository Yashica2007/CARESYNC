import React, { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, MailCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppFooter } from '@/components/common/AppFooter';
import { AppHeader } from '@/components/common/AppHeader';
import { AnimatedPage, FloatingBackdrop } from '@/components/common/MotionPrimitives';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { clearInitialCallbackUrl, getInitialCallbackUrl } from '@/lib/supabase';

type CallbackState = 'verifying' | 'success' | 'expired' | 'failed';

export const AuthCallbackPage: React.FC = () => {
  const { completeEmailVerification } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [status, setStatus] = useState<CallbackState>('verifying');
  const [errorDetail, setErrorDetail] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState<string | undefined>(undefined);

  useEffect(() => {
    let active = true;
    let redirectTimer: number | undefined;

    const processVerification = async () => {
      const initial = getInitialCallbackUrl();
      const effectiveSearch = location.search || initial.search;
      const effectiveHash = location.hash || initial.hash;
      const searchParams = new URLSearchParams(effectiveSearch);
      const hashRaw = effectiveHash.startsWith('#') ? effectiveHash.slice(1) : effectiveHash;
      const hashParams = new URLSearchParams(hashRaw);

      const errorParam = searchParams.get('error') || hashParams.get('error');
      const errorCode = searchParams.get('error_code') || hashParams.get('error_code');
      const errorDesc =
        searchParams.get('error_description') || hashParams.get('error_description');

      if (errorParam || errorCode) {
        clearInitialCallbackUrl();
        const readableDesc = errorDesc ? decodeURIComponent(errorDesc.replace(/\+/g, ' ')) : '';
        if (!active) return;
        setErrorDetail(readableDesc);
        if (
          errorCode === 'otp_expired' ||
          readableDesc.toLowerCase().includes('expired')
        ) {
          setStatus('expired');
        } else {
          setStatus('failed');
        }
        return;
      }

      const code = searchParams.get('code');
      const tokenHash = searchParams.get('token_hash');
      const type = searchParams.get('type') || hashParams.get('type');
      const hasAccessToken = Boolean(hashParams.get('access_token'));

      try {
        const result = await completeEmailVerification({
          code,
          tokenHash,
          type,
          hasAccessToken,
        });

        clearInitialCallbackUrl();
        if (!active) return;

        if (result.status === 'missing_token') {
          setStatus('failed');
          return;
        }

        setVerifiedEmail(result.email);
        setStatus('success');
        showToast(t('auth.verifiedSuccessTitle'), 'success', result.email);
        redirectTimer = window.setTimeout(() => {
          if (active) {
            navigate('/login?verified=1', { replace: true });
          }
        }, 1600);
      } catch (err) {
        clearInitialCallbackUrl();
        if (!active) return;
        const msg = err instanceof Error ? err.message : String(err);
        setErrorDetail(msg);
        if (msg.toLowerCase().includes('expired')) {
          setStatus('expired');
        } else {
          setStatus('failed');
        }
      }
    };

    void processVerification();

    return () => {
      active = false;
      if (redirectTimer) window.clearTimeout(redirectTimer);
    };
  }, [completeEmailVerification, location.hash, location.search, navigate, showToast, t]);

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingBackdrop />
      <AppHeader />

      <AnimatedPage className="flex-1">
        <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <Card className="border-2 border-purple-200 bg-gradient-to-br from-white via-[#F5F3FF]/70 to-[#CCFBF1]/60 shadow-xl">
            <CardContent className="p-8 sm:p-10 text-center space-y-5">
              {status === 'verifying' && (
                <>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0F766E] to-[#7C3AED] text-white shadow-lg">
                    <Loader2 className="h-10 w-10 animate-spin" />
                  </div>
                  <h1 className="cs-heading font-black text-[#0F172A]">
                    {t('auth.verifyingEmail')}
                  </h1>
                </>
              )}

              {status === 'success' && (
                <>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#16A34A] to-[#0F766E] text-white shadow-lg">
                    <MailCheck className="h-10 w-10" />
                  </div>
                  <h1 className="cs-heading font-black text-[#15803D]">
                    {t('auth.verifiedSuccessTitle')}
                  </h1>
                  {verifiedEmail && (
                    <p className="cs-body font-bold text-[#0F766E]">{verifiedEmail}</p>
                  )}
                  <p className="cs-lg text-slate-700 cs-hc-muted">
                    {t('auth.verifiedSignInBanner')}
                  </p>
                  <div className="pt-2 flex justify-center">
                    <Button
                      asChild
                      size="lg"
                      className="bg-gradient-to-r from-[#0F766E] to-[#7C3AED] text-white"
                    >
                      <Link to="/login?verified=1">{t('auth.goToSignIn')}</Link>
                    </Button>
                  </div>
                </>
              )}

              {(status === 'expired' || status === 'failed') && (
                <>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#DC2626] to-[#F43F5E] text-white shadow-lg">
                    <AlertTriangle className="h-10 w-10" />
                  </div>
                  <h1 className="cs-heading font-black text-[#DC2626]">
                    {status === 'expired'
                      ? t('auth.verificationExpiredTitle')
                      : t('auth.verificationFailedTitle')}
                  </h1>
                  <p className="cs-lg text-slate-700 cs-hc-muted">
                    {status === 'expired'
                      ? t('auth.verificationExpiredBody')
                      : t('auth.verificationFailedBody')}
                  </p>
                  {errorDetail && (
                    <p className="rounded-2xl border border-red-200 bg-red-50 p-3 cs-sm font-semibold text-[#DC2626]">
                      {errorDetail}
                    </p>
                  )}
                  <div className="pt-2 flex flex-wrap justify-center gap-4">
                    <Button asChild size="lg" variant="default">
                      <Link to="/login">{t('auth.goToSignIn')}</Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link to="/register">{t('auth.tryRegisterAgain')}</Link>
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </main>
      </AnimatedPage>

      <AppFooter />
    </div>
  );
};
