import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Heart,
  Baby,
  Shield,
  Coins,
  PlusCircle,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';
import { useDashboardStore, defaultStats } from '../../store/useDashboardStore';

interface DashboardViewProps {
  onAction: (action: string) => void;
  onNavigate: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onAction, onNavigate }) => {
  const { t } = useTranslation();
  const stats = useDashboardStore((state) => state.stats) || defaultStats;
  const refreshStats = useDashboardStore((state) => state.refreshStats);

  useEffect(() => {
    refreshStats();
  }, []);

  // Reload stats when navigating to dashboard
  useEffect(() => {
    refreshStats();
  }, [onNavigate, refreshStats]);

  const kpis = [
    {
      title: t('dashboard.active_flock'),
      value: stats.totalAnimals,
      unit: t('dashboard.heads_unit'),
      icon: SheepIcon,
      color: 'var(--ac)',
      bg: 'var(--acs)',
    },
    {
      title: t('dashboard.pregnant_ewes'),
      value: stats.pregnantEwes,
      unit: t('dashboard.ewes_unit'),
      icon: Heart,
      color: 'var(--clay)',
      bg: 'rgba(201, 91, 124, 0.13)',
    },
    {
      title: t('dashboard.active_rams'),
      value: stats.activeRams,
      unit: t('dashboard.rams_unit'),
      icon: Shield,
      color: 'var(--gold)',
      bg: 'rgba(95, 179, 201, 0.13)',
    },
    {
      title: t('dashboard.monthly_profit'),
      value: stats.financialSummary?.balance?.toLocaleString?.('fr-MA', { minimumFractionDigits: 0 }) || '0',
      unit: t('common.currency'),
      icon: Coins,
      color: (stats.financialSummary?.balance ?? 0) >= 0 ? 'var(--ac)' : 'var(--clay)',
      bg: (stats.financialSummary?.balance ?? 0) >= 0 ? 'var(--acs)' : 'rgba(201, 91, 124, 0.13)',
    },
  ];

  return (
    <div className="space-y-6 animate-in">
      {/* Welcome & Quick Action Bar */}
      <div 
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl"
        style={{
          background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
          boxShadow: '0 10px 30px -6px var(--ac)',
          color: 'var(--btx)',
        }}
      >
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {t('dashboard.welcome')} {t('dashboard.farm_name')}
          </h2>
          <p className="text-xs mt-1" style={{ opacity: 0.8 }}>
            {t('dashboard.farm_description')}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onAction('register_animal')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer border"
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              borderColor: 'rgba(255, 255, 255, 0.3)',
            }}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('dashboard.register_animal')}</span>
          </button>
          <button
            onClick={() => onAction('record_birth')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer border"
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              borderColor: 'rgba(255, 255, 255, 0.3)',
            }}
          >
            <Baby className="w-3.5 h-3.5" />
            <span>{t('dashboard.record_birth')}</span>
          </button>
          <button
            onClick={() => onAction('record_expense')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer border"
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              borderColor: 'rgba(255, 255, 255, 0.3)',
            }}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>{t('dashboard.record_expense')}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                boxShadow: 'var(--sh)',
                backdropFilter: 'blur(10px) saturate(150%)',
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{kpi.title}</p>
                  <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
                    <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--ink)' }}>
                      {kpi.value}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--mut)' }}>{kpi.unit}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl" style={{ background: kpi.bg }}>
                  <Icon className="w-5 h-5" style={{ color: kpi.color }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bento Middle: Attention Panel & Financial Recap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Needs Attention Widget */}
        <div 
          className="lg:col-span-2 p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <AlertTriangle className="w-4 h-4" style={{ color: 'var(--clay)' }} />
                <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                  {t('dashboard.urgent_alerts')}
                </h3>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full border" style={{ color: 'var(--ac)', background: 'var(--acs)', borderColor: 'var(--acs)' }}>
                {t('dashboard.up_to_date')}
              </span>
            </div>

            <div className="py-8 text-center rounded-xl border border-dashed" style={{ background: 'var(--s2)', borderColor: 'var(--line)' }}>
              <p className="text-xs" style={{ color: 'var(--mut)' }}>{t('dashboard.no_alerts')}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 flex items-center justify-between text-xs" style={{ borderTop: '1px solid var(--line)', color: 'var(--mut)' }}>
            <span>{t('dashboard.daily_monitoring')}</span>
            <button
              onClick={() => onNavigate('health')}
              className="flex items-center space-x-1 rtl:space-x-reverse cursor-pointer font-medium transition-colors"
              style={{ color: 'var(--ac)' }}
            >
              <span>{t('dashboard.view_health_records')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Financial Mini Recap */}
        <div 
          className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between"
          style={{
            background: 'var(--acs)',
            border: '1px solid var(--acs)',
            boxShadow: 'var(--sh)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <TrendingUp className="w-4 h-4" style={{ color: 'var(--ac)' }} />
                <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                  {t('nav.finance_dashboard')}
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: 'var(--mut)' }}>{t('nav.income')}</span>
                <span className="font-semibold tabular-nums" style={{ color: 'var(--ac)' }}>
                  +{stats.financialSummary.income.toLocaleString()} {t('common.currency')}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: 'var(--mut)' }}>{t('nav.expenses')}</span>
                <span className="font-semibold tabular-nums" style={{ color: 'var(--clay)' }}>
                  -{stats.financialSummary.expense.toLocaleString()} {t('common.currency')}
                </span>
              </div>
              <div className="pt-2 flex justify-between items-center text-xs" style={{ borderTop: '1px solid var(--line)' }}>
                <span className="font-medium" style={{ color: 'var(--ink)' }}>{t('dashboard.net_balance')}</span>
                <span className="font-bold tabular-nums" style={{ color: 'var(--ink)' }}>
                  {stats.financialSummary.balance.toLocaleString()} {t('common.currency')}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('finance')}
            className="w-full mt-4 px-4 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
              color: 'var(--btx)',
              boxShadow: '0 6px 18px -6px var(--ac)',
            }}
          >
            {t('dashboard.transaction_details')}
          </button>
        </div>
      </div>
    </div>
  );
};