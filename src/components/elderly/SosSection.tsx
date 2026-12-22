import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, MapPin, ShieldAlert, Siren, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { SpeakButton } from '@/components/common/SpeakButton';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useCareSync } from '@/contexts/CareSyncContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateTime } from '@/lib/utils';
import { EmergencyAlert, LocationInfo } from '@/types/caresync';

function requestBrowserCoordinates(): Promise<LocationInfo> {
  const now = new Date().toISOString();
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({
        latitude: null,
        longitude: null,
        status: 'unavailable',
        sharingEnabled: true,
        updatedAt: now,
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
          accuracy: Math.round(pos.coords.accuracy),
          status: 'available',
          sharingEnabled: true,
          updatedAt: new Date().toISOString(),
        });
      },
      () => {
        resolve({
          latitude: null,
          longitude: null,
          status: 'unavailable',
          sharingEnabled: true,
          updatedAt: new Date().toISOString(),
        });
      },
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 60000 }
    );
  });
}

export const SosSection: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { currentUser } = useAuth();
  const { state, triggerSosAlert } = useCareSync();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentAlert, setSentAlert] = useState<EmergencyAlert | null>(null);

  useEffect(() => {
    if (searchParams.get('sos') === '1') {
      setConfirmOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('sos');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleConfirmSos = async () => {
    setSending(true);
    const loc = await requestBrowserCoordinates();
    const alert = triggerSosAlert(
      currentUser?.name || state.elderlyUser.name,
      currentUser?.phone || state.elderlyUser.phone,
      loc
    );
    setSending(false);
    setConfirmOpen(false);
    setSentAlert(alert);
  };

  return (
    <section aria-label="Emergency SOS" className="space-y-4">
      <div className="relative">
        <div
          aria-hidden="true"
          className="cs-hc-bg-hide pointer-events-none absolute -inset-1.5 rounded-[2rem] bg-gradient-to-r from-[#DC2626]/35 via-[#F43F5E]/35 to-[#FB7185]/35 blur-md animate-pulse"
        />
        <motion.button
          id="caresync-sos-trigger"
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.985 }}
          onClick={() => setConfirmOpen(true)}
          className={`animate-sos-pulse relative flex w-full items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#DC2626] via-[#E11D48] to-[#FB7185] px-6 py-5 text-white shadow-2xl transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-300 cursor-pointer ${
            compact ? 'min-h-[100px] sm:min-h-[112px]' : 'min-h-[116px] sm:min-h-[132px]'
          }`}
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-4 ring-white/30"
            >
              <Siren className="h-10 w-10 sm:h-12 sm:w-12 text-white" aria-hidden="true" />
            </motion.div>

            <div className="text-left">
              <div className="text-2xl sm:text-4xl font-black tracking-wide drop-shadow-sm">
                {t('sos.mainTitle')}
              </div>
              <p className="cs-lg font-extrabold text-rose-50 mt-0.5">{t('sos.tapSupport')}</p>
              <p className="cs-sm font-medium text-rose-100 hidden sm:block">{t('home.sosSub')}</p>
            </div>
          </div>

          <span className="hidden md:inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-5 py-3 cs-body font-black text-[#DC2626] shadow-md">
            <ShieldAlert className="h-6 w-6" />
            <span>{t('home.sosLabel')}</span>
          </span>
        </motion.button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <SpeakButton
          id="sos-instruction-speak"
          text={`${t('sos.mainTitle')}. ${t('sos.tapSupport')} ${t('home.sosSub')}`}
        />
      </div>

      <AnimatePresence>
        {sentAlert && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="cs-hc-surface rounded-3xl border-2 border-[#16A34A] bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-lg space-y-3"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-9 w-9 shrink-0 text-[#16A34A] mt-0.5" />
                <div className="space-y-1.5">
                  <h2 className="cs-subheading font-extrabold text-[#15803D]">
                    {t('sos.localAlertNote')}
                  </h2>
                  <p className="cs-body font-semibold text-[#0F172A]">
                    {sentAlert.location.status === 'available'
                      ? t('home.sosSentWithLoc')
                      : t('home.sosSentNoLoc')}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 cs-sm text-slate-700">
                    <span className="rounded-full bg-white px-3 py-1 border border-emerald-300 font-bold">
                      {formatDateTime(sentAlert.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 border border-teal-300 font-bold">
                      <MapPin className="h-4 w-4 text-[#0F766E]" />
                      {sentAlert.location.status === 'available' &&
                      sentAlert.location.latitude !== null
                        ? `${t('sos.locationGranted')}: ${sentAlert.location.latitude}, ${sentAlert.location.longitude}`
                        : t('sos.locationDenied')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <SpeakButton
                  id="sos-sent-speak"
                  text={`${t('sos.localAlertNote')}. ${
                    sentAlert.location.status === 'available'
                      ? t('home.sosSentWithLoc')
                      : t('home.sosSentNoLoc')
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setSentAlert(null)}
                  aria-label={t('common.close')}
                  className="min-h-[48px] min-w-[48px] rounded-xl p-2 text-slate-600 hover:bg-emerald-100 cursor-pointer"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 cs-sm font-bold text-amber-950">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
              <div>
                <p>{t('sos.remoteNotConfigured')}</p>
                <p className="mt-1">{t('home.sosSafetyNote')}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="border-4 border-[#DC2626] bg-gradient-to-b from-rose-50 via-white to-white">
          <div className="space-y-5 text-center">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#DC2626] to-[#FB7185] text-white shadow-lg"
            >
              <Siren className="h-12 w-12" />
            </motion.div>

            <DialogTitle className="text-[#DC2626]">{t('home.sosModalTitle')}</DialogTitle>
            <DialogDescription className="cs-lg font-medium text-[#0F172A]">
              {t('home.sosModalDesc')}
            </DialogDescription>

            <div className="flex justify-center">
              <SpeakButton
                id="sos-modal-speak"
                text={`${t('home.sosModalTitle')} ${t('home.sosModalDesc')}`}
              />
            </div>

            <div className="grid gap-4 pt-2">
              <Button
                variant="destructive"
                size="lg"
                disabled={sending}
                onClick={handleConfirmSos}
                className="min-h-[76px] w-full bg-gradient-to-r from-[#DC2626] to-[#F43F5E] text-2xl font-black shadow-lg hover:brightness-110"
              >
                {sending ? t('common.loading') : t('home.sosConfirm')}
              </Button>

              <Button
                variant="outline"
                size="lg"
                disabled={sending}
                onClick={() => setConfirmOpen(false)}
                className="min-h-[68px] w-full text-xl font-extrabold"
              >
                {t('home.sosCancel')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};
