import React, { useEffect, useState } from 'react';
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

interface DashboardViewProps {
  onAction: (action: string) => void;
  onNavigate: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onAction, onNavigate }) => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<any>({
    totalAnimals: 0,
    activeRams: 0,
    activeEwes: 0,
    pregnantEwes: 0,
    recentBirths: [],
    financialSummary: { income: 0, expense: 0, balance: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      if (window.api) {
        const res = await window.api.getDashboardStats();
        if (res.success) {
          setStats(res.data);
        }
      }
    } catch (e) {
      console.error('Failed to load stats', e);
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    {
      title: t('dashboard.active_flock'),
      value: stats.totalAnimals,
      unit: 'têtes',
      icon: SheepIcon,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      title: t('dashboard.pregnant_ewes'),
      value: stats.pregnantEwes,
      unit: 'brebis',
      icon: Heart,
      color: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      title: t('dashboard.active_rams'),
      value: stats.activeRams,
      unit: 'béliers',
      icon: Shield,
      color: 'text-info',
      bg: 'bg-info/10',
    },
    {
      title: t('dashboard.monthly_profit'),
      value: stats.financialSummary.balance.toLocaleString('fr-MA', { minimumFractionDigits: 0 }),
      unit: t('common.currency'),
      icon: Coins,
      color: stats.financialSummary.balance >= 0 ? 'text-success' : 'text-destructive',
      bg: stats.financialSummary.balance >= 0 ? 'bg-success/10' : 'bg-destructive/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border p-6 rounded-2xl shadow-xs">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {t('dashboard.welcome')} Élevage Sardi
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Système de gestion optimisé pour la race Sardi marocaine. Données enregistrées localement.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onAction('register_animal')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('dashboard.register_animal')}</span>
          </button>
          <button
            onClick={() => onAction('record_birth')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Baby className="w-3.5 h-3.5" />
            <span>{t('dashboard.record_birth')}</span>
          </button>
          <button
            onClick={() => onAction('record_expense')}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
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
              className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-muted-foreground">{kpi.title}</p>
                <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
                  <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    {loading ? '-' : kpi.value}
                  </span>
                  <span className="text-xs text-muted-foreground">{kpi.unit}</span>
                </div>
              </div>
              <div className={`p-3 rounded-xl ${kpi.bg}`}>
                <Icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bento Middle: Attention Panel & Financial Recap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Needs Attention Widget */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <AlertTriangle className="w-4 h-4 text-warning" />
                <h3 className="text-sm font-semibold text-foreground">
                  {t('dashboard.urgent_alerts')}
                </h3>
              </div>
              <span className="text-[11px] text-muted-foreground bg-accent px-2 py-0.5 rounded-full">
                À jour
              </span>
            </div>

            <div className="py-8 text-center bg-accent/30 rounded-lg border border-dashed border-border">
              <p className="text-xs text-muted-foreground">{t('dashboard.no_alerts')}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
            <span>Surveillance sanitaire quotidienne active</span>
            <button
              onClick={() => onNavigate('health')}
              className="text-primary hover:underline flex items-center space-x-1 rtl:space-x-reverse cursor-pointer font-medium"
            >
              <span>Voir le carnet sanitaire</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Financial Mini Recap */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <TrendingUp className="w-4 h-4 text-success" />
                <h3 className="text-sm font-semibold text-foreground">
                  {t('nav.finance_dashboard')}
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">{t('nav.income')}</span>
                <span className="font-semibold text-success tabular-nums">
                  +{stats.financialSummary.income.toLocaleString()} {t('common.currency')}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">{t('nav.expenses')}</span>
                <span className="font-semibold text-destructive tabular-nums">
                  -{stats.financialSummary.expense.toLocaleString()} {t('common.currency')}
                </span>
              </div>
              <div className="pt-2 border-t border-border flex justify-between items-center text-xs">
                <span className="font-medium text-foreground">Bilan net</span>
                <span className="font-bold text-foreground tabular-nums">
                  {stats.financialSummary.balance.toLocaleString()} {t('common.currency')}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('finance')}
            className="w-full mt-4 bg-accent hover:bg-accent/80 text-foreground py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            Détails des transactions
          </button>
        </div>
      </div>
    </div>
  );
};
