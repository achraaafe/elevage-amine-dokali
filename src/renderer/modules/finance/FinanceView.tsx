import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Plus,
  X,
  Check,
  Calendar,
} from 'lucide-react';

export const FinanceView: React.FC = () => {
  const { t } = useTranslation();
  const [transactionsList, setTransactionsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    type: 'income',
    category: 'animal_sale',
    amount: 3500,
    date: new Date().toISOString().slice(0, 10),
    counterpartyName: '',
    notes: '',
  });

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      if (window.api) {
        const res = await window.api.getTransactions();
        if (res.success) {
          setTransactionsList(res.data);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || formData.amount <= 0) return;

    try {
      if (window.api) {
        const res = await window.api.createTransaction(formData);
        if (res.success) {
          setIsModalOpen(false);
          setFormData({
            type: 'income',
            category: 'animal_sale',
            amount: 3500,
            date: new Date().toISOString().slice(0, 10),
            counterpartyName: '',
            notes: '',
          });
          loadTransactions();
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const totalIncome = transactionsList
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalExpense = transactionsList
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const netBalance = totalIncome - totalExpense;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {t('nav.finance_dashboard')}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Comptabilité simplifiée, rentabilité et flux financiers de la ferme
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle transaction</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('nav.income')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-success tabular-nums">
                +{totalIncome.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-success/10 text-success">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('nav.expenses')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-destructive tabular-nums">
                -{totalExpense.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-destructive/10 text-destructive">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Solde Net de la Ferme</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span
                className={`text-2xl font-bold tracking-tight tabular-nums ${
                  netBalance >= 0 ? 'text-foreground' : 'text-destructive'
                }`}
              >
                {netBalance.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <Coins className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Historique des opérations financières
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 text-start">Date</th>
                <th className="px-4 py-3 text-start">Type</th>
                <th className="px-4 py-3 text-start">Catégorie</th>
                <th className="px-4 py-3 text-start">Tiers / Client / Fournisseur</th>
                <th className="px-4 py-3 text-start">Remarques</th>
                <th className="px-4 py-3 text-end">Montant ({t('common.currency')})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactionsList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    <Coins className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-medium">Aucune opération financière enregistrée</p>
                  </td>
                </tr>
              ) : (
                transactionsList.map((t) => (
                  <tr key={t.id} className="hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-muted-foreground tabular-nums">
                      {t.date}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          t.type === 'income'
                            ? 'bg-success/15 text-success'
                            : 'bg-destructive/15 text-destructive'
                        }`}
                      >
                        {t.type === 'income' ? 'Recette' : 'Dépense'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">{t.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{t.counterpartyName || '-'}</td>
                    <td className="px-4 py-3 text-muted-foreground">{t.notes || '-'}</td>
                    <td
                      className={`px-4 py-3 text-end font-bold tabular-nums ${
                        t.type === 'income' ? 'text-success' : 'text-destructive'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}
                      {t.amount?.toLocaleString()} {t('common.currency')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Coins className="w-4 h-4 text-primary" />
                <span>Nouvelle opération financière</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Type de flux
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="income">Recette (Entrée)</option>
                    <option value="expense">Dépense (Sortie)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Montant ({t('common.currency')}) *
                  </label>
                  <input
                    type="number"
                    step="10"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums font-bold"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Catégorie
                </label>
                <select
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="animal_sale">Vente d'animaux (Aïd / Élevage)</option>
                  <option value="feed_purchase">Achat d'aliments (Orge, Foin, Son)</option>
                  <option value="medication">Pharmacie vétérinaire & Soins</option>
                  <option value="equipment">Équipement & Bâtiment</option>
                  <option value="labor">Main d'oeuvre</option>
                  <option value="other">Autre charge</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Client / Fournisseur / Tiers
                </label>
                <input
                  type="text"
                  placeholder="Ex: Coopérative Chaouia, Vétérinaire..."
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.counterpartyName}
                  onChange={(e) => setFormData({ ...formData, counterpartyName: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Date
                </label>
                <input
                  type="date"
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t('common.save')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
