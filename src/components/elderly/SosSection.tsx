import React, { useState } from 'react';
import { CheckCircle2, MapPin, Siren, X } from 'lucide-react';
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

export const SosSection: React.FC = () => {
  const { currentUser } = useAuth();
  const { state, triggerSosAlert } = useCareSync();
  const { t } = useLanguage();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentAlert, setSentAlert] = useState<EmergencyAlert | null>(null);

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
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="animate-sos-pulse flex min-h-[104px] sm:min-h-[120px] w-full items-center justify-center gap-4 sm:gap-6 rounded-3xl bg-[#DC2626] px-6 py-5 text-white shadow-xl transition hover:bg-[#B91C1C] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-300 cursor-pointer"
      >
        <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-white/20">
          <Siren className="h-10 w-10 sm:h-12 sm:w-12 text-white" aria-hidden="true" />
        </div>
        <div className="text-left">
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-black tracking-wider">
              {t('home.sosLabel')}
            </span>
            <span className="text-xl sm:text-2xl font-extrabold uppercase tracking-wide">
              — {t('home.sosTapHere')}
            </span>
          </div>
          <p className="cs-sm font-medium text-red-100 mt-1">{t('home.sosSub')}</p>
        </div>
      </button>

      {sentAlert && (
        <div
          role="status"
          className="rounded-3xl border-2 border-[#16A34A] bg-green-50 p-6 shadow-sm space-y-3"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-8 w-8 shrink-0 text-[#16A34A] mt-0.5" />
              <div className="space-y-1">
                <h2 className="cs-subheading font-extrabold text-[#15803D]">
                  {t('home.sosSentTitle')}
                </h2>
                <p className="cs-body font-medium text-[#0F172A]">
                  {sentAlert.location.status === 'available'
                    ? t('home.sosSentWithLoc')
                    : t('home.sosSentNoLoc')}
                </p>
                <p className="cs-sm text-slate-700 flex flex-wrap items-center gap-2 pt-1">
                  <span>{formatDateTime(sentAlert.createdAt)}</span>
                  {sentAlert.location.status === 'available' &&
                    sentAlert.location.latitude !== null && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-0.5 border border-green-300 font-semibold">
                        <MapPin className="h-4 w-4 text-[#0F766E]" />
                        {sentAlert.location.latitude}, {sentAlert.location.longitude}
                      </span>
                    )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <SpeakButton
                id="sos-sent-speak"
                text={`${t('home.sosSentTitle')}. ${
                  sentAlert.location.status === 'available'
                    ? t('home.sosSentWithLoc')
                    : t('home.sosSentNoLoc')
                }`}
              />
              <button
                type="button"
                onClick={() => setSentAlert(null)}
                aria-label={t('common.close')}
                className="min-h-[48px] min-w-[48px] rounded-xl p-2 text-slate-600 hover:bg-green-100 cursor-pointer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <p className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 cs-sm font-semibold text-amber-950">
            {t('home.sosSafetyNote')}
          </p>
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="border-4 border-[#DC2626]">
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-[#DC2626]">
              <Siren className="h-12 w-12" />
            </div>

            <DialogTitle className="text-[#DC2626]">{t('home.sosModalTitle')}</DialogTitle>
            <DialogDescription className="cs-lg text-[#0F172A]">
              {t('home.sosModalDesc')}
            </DialogDescription>

            <div className="grid gap-4 pt-2">
              <Button
                variant="destructive"
                size="lg"
                disabled={sending}
                onClick={handleConfirmSos}
                className="min-h-[76px] w-full text-2xl font-black"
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
