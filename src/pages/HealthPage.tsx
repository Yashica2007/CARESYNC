import React, { useState } from 'react';
import { Activity, AlertCircle, Droplets, HeartPulse, Scale } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppHeader } from '@/components/common/AppHeader';
import { SubPageHeader } from '@/components/common/SubPageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useCareSync } from '@/contexts/CareSyncContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateTime } from '@/lib/utils';

export const HealthPage: React.FC = () => {
  const { state, addHealthReading } = useCareSync();
  const { t } = useLanguage();

  const [heartRate, setHeartRate] = useState('75');
  const [systolicBp, setSystolicBp] = useState('124');
  const [diastolicBp, setDiastolicBp] = useState('80');
  const [bloodSugar, setBloodSugar] = useState('118');
  const [weight, setWeight] = useState('62');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hr = Number(heartRate);
    const sys = Number(systolicBp);
    const dia = Number(diastolicBp);
    const sugar = Number(bloodSugar);
    const wt = Number(weight);

    if ([hr, sys, dia, sugar, wt].some((n) => Number.isNaN(n) || n <= 0)) return;

    addHealthReading({
      heartRate: hr,
      systolicBp: sys,
      diastolicBp: dia,
      bloodSugar: sugar,
      weight: wt,
    });
  };

  const chartData = state.healthReadings.map((r) => ({
    name: r.dateLabel,
    systolic: r.systolicBp,
    diastolic: r.diastolicBp,
    heartRate: r.heartRate,
    bloodSugar: r.bloodSugar,
  }));

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
        <SubPageHeader
          title={t('health.title')}
          subtitle={t('health.subtitle')}
          speakId="health-header"
        />

        {/* Medical Disclaimer */}
        <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-950">
          <AlertCircle className="h-7 w-7 shrink-0 text-amber-700 mt-0.5" />
          <p className="cs-body font-semibold">{t('health.disclaimer')}</p>
        </div>

        {/* Manual Entry Form */}
        <Card>
          <CardHeader>
            <CardTitle>{t('health.addEntry')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="hr-input" className="mb-1.5 flex items-center gap-2 cs-body font-bold">
                  <HeartPulse className="h-5 w-5 text-[#DC2626]" />
                  <span>
                    {t('home.heartRate')} ({t('health.heartRateUnit')})
                  </span>
                </label>
                <Input
                  id="hr-input"
                  type="number"
                  min={30}
                  max={220}
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="sys-input" className="mb-1.5 flex items-center gap-2 cs-body font-bold">
                  <Activity className="h-5 w-5 text-[#0F766E]" />
                  <span>{t('health.systolic')}</span>
                </label>
                <Input
                  id="sys-input"
                  type="number"
                  min={60}
                  max={260}
                  value={systolicBp}
                  onChange={(e) => setSystolicBp(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="dia-input" className="mb-1.5 flex items-center gap-2 cs-body font-bold">
                  <Activity className="h-5 w-5 text-[#0F766E]" />
                  <span>{t('health.diastolic')}</span>
                </label>
                <Input
                  id="dia-input"
                  type="number"
                  min={40}
                  max={160}
                  value={diastolicBp}
                  onChange={(e) => setDiastolicBp(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="sugar-input" className="mb-1.5 flex items-center gap-2 cs-body font-bold">
                  <Droplets className="h-5 w-5 text-[#0369A1]" />
                  <span>
                    {t('home.bloodSugar')} ({t('health.sugarUnit')})
                  </span>
                </label>
                <Input
                  id="sugar-input"
                  type="number"
                  min={40}
                  max={500}
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="wt-input" className="mb-1.5 flex items-center gap-2 cs-body font-bold">
                  <Scale className="h-5 w-5 text-[#16A34A]" />
                  <span>
                    {t('home.weight')} ({t('health.weightUnit')})
                  </span>
                </label>
                <Input
                  id="wt-input"
                  type="number"
                  step="0.1"
                  min={20}
                  max={250}
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-end">
                <Button type="submit" size="lg" className="w-full">
                  {t('health.saveReading')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t('health.bpChartTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 14, fill: '#0F172A' }} />
                  <YAxis tick={{ fontSize: 14, fill: '#0F172A' }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="systolic"
                    name={t('health.systolic')}
                    stroke="#0F766E"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="diastolic"
                    name={t('health.diastolic')}
                    stroke="#0369A1"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('health.vitalsChartTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 14, fill: '#0F172A' }} />
                  <YAxis tick={{ fontSize: 14, fill: '#0F172A' }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="heartRate"
                    name={t('home.heartRate')}
                    stroke="#DC2626"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="bloodSugar"
                    name={t('home.bloodSugar')}
                    stroke="#F59E0B"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Records History */}
        <Card>
          <CardHeader>
            <CardTitle>{t('health.recordsTable')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[...state.healthReadings].reverse().map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant={r.source === 'user_recorded' ? 'default' : 'info'}>
                    {r.source === 'user_recorded'
                      ? t('common.userRecordedBadge')
                      : t('common.demoBadge')}
                  </Badge>
                  <span className="cs-body font-bold">
                    BP: {r.systolicBp}/{r.diastolicBp} • HR: {r.heartRate} • Sugar: {r.bloodSugar} •{' '}
                    {r.weight} kg
                  </span>
                </div>
                <span className="cs-sm text-slate-600">{formatDateTime(r.timestamp)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
