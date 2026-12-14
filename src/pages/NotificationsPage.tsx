import React from 'react';
import { Bell, CheckCheck, HeartPulse, Pill, Siren, Users } from 'lucide-react';
import { AppHeader } from '@/components/common/AppHeader';
import { SpeakButton } from '@/components/common/SpeakButton';
import { SubPageHeader } from '@/components/common/SubPageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useCareSync } from '@/contexts/CareSyncContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { TranslationKey } from '@/i18n/translations';
import { formatDateTime } from '@/lib/utils';
import { NotificationType } from '@/types/caresync';

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case 'sos':
      return <Siren className="h-7 w-7 text-[#DC2626]" />;
    case 'medicine_missed':
      return <Pill className="h-7 w-7 text-[#F59E0B]" />;
    case 'medicine_reminder':
      return <Pill className="h-7 w-7 text-[#0F766E]" />;
    case 'health_update':
      return <HeartPulse className="h-7 w-7 text-[#0369A1]" />;
    default:
      return <Users className="h-7 w-7 text-[#16A34A]" />;
  }
}

export const NotificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { state, markNotificationRead, markAllNotificationsRead } = useCareSync();
  const { t } = useLanguage();

  const role = currentUser?.role || 'elderly';
  const items = state.notifications.filter((n) => n.targetRoles.includes(role));

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
        <SubPageHeader
          title={t('notif.title')}
          subtitle={t('notif.subtitle')}
          speakId="notif-header"
        />

        <div className="flex justify-end">
          <Button variant="tealSoft" onClick={markAllNotificationsRead}>
            <CheckCheck className="h-6 w-6" />
            <span>{t('notif.markAllRead')}</span>
          </Button>
        </div>

        {items.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center cs-lg text-slate-600">
              <Bell className="mx-auto mb-3 h-10 w-10 text-slate-400" />
              {t('notif.empty')}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const titleText = item.titleKey
                ? t(item.titleKey as TranslationKey, item.params)
                : item.customTitle || '';
              const bodyText = item.messageKey
                ? t(item.messageKey as TranslationKey, item.params)
                : item.customMessage || '';

              return (
                <Card
                  key={item.id}
                  onClick={() => !item.read && markNotificationRead(item.id)}
                  className={
                    item.type === 'sos'
                      ? 'border-2 border-[#DC2626] bg-red-50/70'
                      : !item.read
                        ? 'border-2 border-[#0F766E]/50 bg-white'
                        : 'border-slate-200 bg-white/80'
                  }
                >
                  <CardContent className="flex flex-wrap items-start justify-between gap-4 p-5">
                    <div className="flex items-start gap-4">
                      <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100">
                        {getNotificationIcon(item.type)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="cs-lg font-extrabold">{titleText}</h2>
                          {!item.read && <Badge variant="default">New</Badge>}
                        </div>
                        <p className="cs-body text-slate-700">{bodyText}</p>
                        <p className="cs-sm text-slate-500">{formatDateTime(item.timestamp)}</p>
                      </div>
                    </div>

                    <SpeakButton id={`notif-speak-${item.id}`} text={`${titleText}. ${bodyText}`} />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
