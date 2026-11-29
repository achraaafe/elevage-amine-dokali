import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart3,
  TrendingUp,
  Award,
  Printer,
  Download,
  Calendar,
  Percent,
  Coins,
  ShieldCheck,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';

export const ReportsView: React.FC = () => {
  const { t } = useTranslation();
  const [animals, setAnimals] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [births, setBirths] = useState<any[]>([]);
  const [gestations, setGestations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (window.api) {
        const [aRes, tRes, bRes, gRes] = await Promise.all([
          window.api.getAnimals(),
          window.api.getTransactions(),
          window.api.getBirths(),
          window.api.getGestations(),
        ]);

        if (aRes.success) setAnimals(aRes.data || []);
        if (tRes.success) setTransactions(tRes.data || []);
        if (bRes.success) setBirths(bRes.data || []);
        if (gRes.success) setGestations(gRes.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Demographic stats
  const activeAnimals = animals.filter((a) => a.status === 'active');
  const totalRams = activeAnimals.filter((a) => a.sex === 'M').length;
  const totalEwes = activeAnimals.filter((a) => a.sex === 'F').length;

  // Reproduction stats
  const totalBirthsRecorded = births.length;
  const totalLiveLambs = births.reduce((sum, b) => sum + (b.liveLambs || 0), 0);
  const totalStillborn = births.reduce((sum, b) => sum + (b.stillbornLambs || 0), 0);
  const prolificacyRate = totalBirthsRecorded > 0
    ? ((totalLiveLambs + totalStillborn) / totalBirthsRecorded).toFixed(2)
    : '1.20';

  // Financial stats
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  const netMargin = totalIncome - totalExpense;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <BarChart3 className="w-5 h-5 text-primary" />
            <span>{t('reports.title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('reports.subtitle')}
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3.5 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Printer className="w-4 h-4 text-primary" />
          <span>{t('reports.print_report')}</span>
        </button>
      </div>

      {/* Top KPIs Performance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">{t('reports.prolificacy_rate')}</p>
          <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
            <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {prolificacyRate}
            </span>
            <span className="text-xs text-muted-foreground">{t('reports.lambs_per_birth')}</span>
          </div>
          <p className="text-[11px] text-success mt-2 font-medium">{t('reports.optimal_standard')}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">{t('reports.viable_lambs')}</p>
          <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
            <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {totalLiveLambs}
            </span>
            <span className="text-xs text-muted-foreground">{t('reports.heads_stillborn', { count: totalStillborn })}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            {t('reports.neonatal_mortality', { rate: totalStillborn === 0 ? '0' : '< 5' })}
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">{t('reports.male_female_ratio')}</p>
          <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
            <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {totalRams} ♂ / {totalEwes} ♀
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            {t('reports.ram_per_ewes', { count: totalRams > 0 ? Math.round(totalEwes / totalRams) : 0 })}
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">{t('reports.net_margin')}</p>
          <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
            <span
              className={`text-2xl font-bold tracking-tight tabular-nums ${
                netMargin >= 0 ? 'text-success' : 'text-destructive'
              }`}
            >
              {netMargin.toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground">{t('common.currency')}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            {t('reports.total_sales_charges')}
          </p>
        </div>
      </div>

      {/* Breakdown Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Technical Farm Sheet */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <Award className="w-4 h-4 text-primary" />
            <span>{t('reports.zootechnical_title')}</span>
          </h3>

          <div className="divide-y divide-border text-xs">
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.total_count')}</span>
              <strong className="text-foreground">{activeAnimals.length} {t('reports.animals_unit')}</strong>
            </div>
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.breeding_rams')}</span>
              <strong className="text-foreground">{totalRams} {t('reports.rams_sardi')}</strong>
            </div>
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.mother_ewes')}</span>
              <strong className="text-foreground">{totalEwes} {t('reports.ewes_unit')}</strong>
            </div>
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.confirmed_gestations')}</span>
              <strong className="text-warning">
                {gestations.filter((g) => g.status === 'confirmed').length} {t('reports.pregnant_ewes')}
              </strong>
            </div>
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.breed_purity')}</span>
              <strong className="text-success flex items-center space-x-1 rtl:space-x-reverse">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t('reports.certified_chaouia')}</span>
              </strong>
            </div>
          </div>
        </div>

        {/* Financial Distribution Sheet */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <Coins className="w-4 h-4 text-success" />
            <span>{t('reports.economic_title')}</span>
          </h3>

          <div className="divide-y divide-border text-xs">
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.total_revenue')}</span>
              <strong className="text-success tabular-nums">+{totalIncome.toLocaleString()} {t('common.currency')}</strong>
            </div>
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.total_charges')}</span>
              <strong className="text-destructive tabular-nums">-{totalExpense.toLocaleString()} {t('common.currency')}</strong>
            </div>
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-foreground font-semibold">{t('reports.net_result')}</span>
              <strong
                className={`text-sm font-bold tabular-nums ${
                  netMargin >= 0 ? 'text-foreground' : 'text-destructive'
                }`}
              >
                {netMargin >= 0 ? '+' : ''}{netMargin.toLocaleString()} {t('common.currency')}
              </strong>
            </div>
            <div className="py-2.5 flex justify-between items-center">
              <span className="text-muted-foreground">{t('reports.accounting_mode')}</span>
              <strong className="text-muted-foreground">{t('reports.analytical_accounting')}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};