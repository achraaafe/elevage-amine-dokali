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
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      title: t('dashboard.pregnant_ewes'),
      value: stats.pregnantEwes,
      unit: t('dashboard.ewes_unit'),
      icon: Heart,
      color: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      title: t('dashboard.active_rams'),
      value: stats.activeRams,
      unit: t('dashboard.rams_unit'),
      icon: Shield,
      color: 'text-info',
      bg: 'bg-info/10',
    },
    {
      title: t('dashboard.monthly_profit'),
      value: stats.financialSummary?.balance?.toLocaleString?.('fr-MA', { minimumFractionDigits: 0 }) || '0',
      unit: t('common.currency'),
      icon: Coins,
      color: (stats.financialSummary?.balance ?? 0) >= 0 ? 'text-success' : 'text-destructive',
      bg: (stats.financialSummary?.balance ?? 0) >= 0 ? 'bg-success/10' : 'bg-destructive/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-6 rounded-2xl shadow-lg shadow-indigo-500/25 text-white animate-slideUp">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            {t('dashboard.welcome')} {t('dashboard.farm_name')}
          </h2>
          <p className="text-xs text-white/80 mt-1">
            {t('dashboard.farm_description')}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onAction('register_animal')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-white/20 hover:bg-white/30 backdrop-blur-sm px-3.5 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer border border-white/30"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('dashboard.register_animal')}</span>
          </button>
          <button
            onClick={() => onAction('record_birth')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-white/20 hover:bg-white/30 backdrop-blur-sm px-3.5 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer border border-white/30"
          >
            <Baby className="w-3.5 h-3.5" />
            <span>{t('dashboard.record_birth')}</span>
          </button>
          <button
            onClick={() => onAction('record_expense')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-white/20 hover:bg-white/30 backdrop-blur-sm px-3.5 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer border border-white/30"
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
              className="bg-card border border-border/50 rounded-2xl p-5 shadow-md card-hover animate-slideIn"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{kpi.title}</p>
                  <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
                    <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums gradient-text">
                      {kpi.value}
                    </span>
                    <span className="text-xs text-muted-foreground">{kpi.unit}</span>
                  </div>
                </div>
                <div className={`p-3 rounded-xl ${kpi.bg} bg-gradient-to-br from-indigo-500/10 to-purple-500/10`}>
                  <Icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bento Middle: Attention Panel & Financial Recap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Needs Attention Widget */}
        <div className="lg:col-span-2 bg-card border border-border/50 rounded-2xl p-5 shadow-md card-hover flex flex-col justify-between animate-slideIn" style={{ animationDelay: '400ms' }}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-foreground">
                  {t('dashboard.urgent_alerts')}
                </h3>
              </div>
              <span className="text-[11px] text-muted-foreground bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20">
                {t('dashboard.up_to_date')}
              </span>
            </div>

            <div className="py-8 text-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-dashed border-border/50">
              <p className="text-xs text-muted-foreground">{t('dashboard.no_alerts')}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
            <span>{t('dashboard.daily_monitoring')}</span>
            <button
              onClick={() => onNavigate('health')}
              className="text-indigo-500 hover:text-indigo-600 flex items-center space-x-1 rtl:space-x-reverse cursor-pointer font-medium transition-colors"
            >
              <span>{t('dashboard.view_health_records')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Financial Mini Recap */}
        <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-5 shadow-md card-hover flex flex-col justify-between animate-slideIn" style={{ animationDelay: '500ms' }}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-semibold text-foreground">
                  {t('nav.finance_dashboard')}
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">{t('nav.income')}</span>
                <span className="font-semibold text-emerald-500 tabular-nums">
                  +{stats.financialSummary.income.toLocaleString()} {t('common.currency')}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">{t('nav.expenses')}</span>
                <span className="font-semibold text-red-500 tabular-nums">
                  -{stats.financialSummary.expense.toLocaleString()} {t('common.currency')}
                </span>
              </div>
              <div className="pt-2 border-t border-border/50 flex justify-between items-center text-xs">
                <span className="font-medium text-foreground">{t('dashboard.net_balance')}</span>
                <span className="font-bold text-foreground tabular-nums">
                  {stats.financialSummary.balance.toLocaleString()} {t('common.currency')}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('finance')}
            className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/25"
          >
            {t('dashboard.transaction_details')}
          </button>
        </div>
      </div>
    </div>
  );
};