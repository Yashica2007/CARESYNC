import React, { useState } from 'react';
import { Compass, MapPin, Navigation } from 'lucide-react';
import { AppHeader } from '@/components/common/AppHeader';
import { SubPageHeader } from '@/components/common/SubPageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useCareSync } from '@/contexts/CareSyncContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateTime } from '@/lib/utils';

export const LocationPage: React.FC = () => {
  const { state, updateLocation } = useCareSync();
  const { t } = useLanguage();

  const [manualAddress, setManualAddress] = useState(state.location.manualAddress || '');
  const [requesting, setRequesting] = useState(false);
  const [permError, setPermError] = useState('');

  const handleRequestGps = () => {
    if (!navigator.geolocation) {
      setPermError(t('loc.permissionDeniedMsg'));
      updateLocation({ status: manualAddress ? 'manual' : 'unavailable' });
      return;
    }

    setRequesting(true);
    setPermError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRequesting(false);
        updateLocation({
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
          accuracy: Math.round(pos.coords.accuracy),
          status: 'available',
        });
      },
      () => {
        setRequesting(false);
        setPermError(t('loc.permissionDeniedMsg'));
        updateLocation({
          latitude: null,
          longitude: null,
          status: manualAddress.trim() ? 'manual' : 'unavailable',
        });
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualAddress.trim()) return;
    updateLocation({
      manualAddress: manualAddress.trim(),
      status: state.location.latitude !== null ? 'available' : 'manual',
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
        <SubPageHeader title={t('loc.title')} subtitle={t('loc.subtitle')} speakId="loc-header" />

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MapPin className="h-7 w-7 text-[#0F766E]" />
              <CardTitle>{t('loc.sharingToggle')}</CardTitle>
            </div>
            <Switch
              checked={state.location.sharingEnabled}
              onCheckedChange={(checked) => updateLocation({ sharingEnabled: checked })}
              aria-label={t('loc.sharingToggle')}
            />
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              {state.location.status === 'available' && (
                <Badge variant="success">{t('loc.statusAvailable')}</Badge>
              )}
              {state.location.status === 'manual' && (
                <Badge variant="warning">{t('loc.statusManual')}</Badge>
              )}
              {state.location.status === 'unavailable' && (
                <Badge variant="danger">{t('loc.statusUnavailable')}</Badge>
              )}

              <span className="cs-sm text-slate-600">
                {t('loc.lastUpdated')}: {formatDateTime(state.location.updatedAt)}
              </span>
            </div>

            {state.location.latitude !== null && state.location.longitude !== null && (
              <div className="rounded-2xl border-2 border-[#0F766E]/25 bg-[#CCFBF1]/40 p-5 space-y-2">
                <p className="cs-body font-bold flex items-center gap-2">
                  <Compass className="h-6 w-6 text-[#0F766E]" />
                  <span>
                    {t('loc.coordinates')}: {state.location.latitude}, {state.location.longitude}
                  </span>
                </p>
              </div>
            )}

            {state.location.manualAddress && (
              <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5">
                <p className="cs-body font-bold">{t('loc.manualTitle')}:</p>
                <p className="cs-body text-slate-700">{state.location.manualAddress}</p>
              </div>
            )}

            {permError && (
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 cs-body font-semibold text-amber-950">
                {permError}
              </div>
            )}

            <Button size="lg" onClick={handleRequestGps} disabled={requesting}>
              <Navigation className="h-6 w-6" />
              <span>{requesting ? t('common.loading') : t('loc.requestBrowser')}</span>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('loc.manualTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveManual} className="flex flex-col gap-3 sm:flex-row">
              <Input
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder={t('loc.manualPlaceholder')}
                className="flex-1"
              />
              <Button type="submit" size="lg">
                {t('loc.saveManual')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
