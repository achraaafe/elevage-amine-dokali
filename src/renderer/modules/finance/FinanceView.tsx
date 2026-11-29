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
  Filter,
  Download,
  Trash2,
  Edit,
} from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { useTransactionsStore } from '../../store/useTransactionsStore';

export const FinanceView: React.FC = () => {
  const { t } = useTranslation();
  const refreshStats = useDashboardStore((state) => state.refreshStats);
  const { transactions, fetchTransactions, addTransaction, updateTransactionData, removeTransaction, getIncomeTotal, getExpenseTotal, getBalance, getTransactionsByType } = useTransactionsStore();
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  const [formData, setFormData] = useState({
    type: 'income' as 'income' | 'expense',
    category: 'animal_sale',
    amount: 3500,
    date: new Date().toISOString().slice(0, 10),
    animalId: '' as string | undefined,
    counterpartyName: '',
    paymentMethod: 'cash',
    reference: '',
    notes: '',
  });

  const categories = {
    income: [
      { value: 'animal_sale', label: t('finance.categories.animal_sale') },
      { value: 'wool_sale', label: t('finance.categories.wool_sale') },
      { value: 'milk_sale', label: t('finance.categories.milk_sale') },
      { value: 'other_income', label: t('finance.categories.other_income') },
    ],
    expense: [
      { value: 'feed_purchase', label: t('finance.categories.feed_purchase') },
      { value: 'medication', label: t('finance.categories.medication') },
      { value: 'equipment', label: t('finance.categories.equipment') },
      { value: 'labor', label: t('finance.categories.labor') },
      { value: 'veterinary', label: t('finance.categories.veterinary') },
      { value: 'transport', label: t('finance.categories.transport') },
      { value: 'other_expense', label: t('finance.categories.other_expense') },
    ],
  };

  useEffect(() => {
    fetchTransactions();
    setLoading(false);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!formData.amount || formData.amount <= 0) {
      setFormError(t('finance.amount_required'));
      return;
    }

    setFormLoading(true);
    console.log('Tentative de création de transaction:', formData);

    try {
      const success = await addTransaction(formData);
      if (success) {
        setFormSuccess(true);
        setTimeout(() => {
          setIsModalOpen(false);
          setFormSuccess(false);
          resetForm();
          refreshStats();
        }, 1500);
      } else {
        setFormError(t('finance.transaction_error'));
      }
    } catch (e: any) {
      console.error('Erreur lors de la création:', e);
      setFormError(e.message || t('finance.unknown_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTransaction || !formData.amount || formData.amount <= 0) return;

    setFormLoading(true);
    try {
      const success = await updateTransactionData(editingTransaction.id, formData);
      if (success) {
        setIsModalOpen(false);
        setEditingTransaction(null);
        resetForm();
        refreshStats();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(t('finance.delete_confirm'))) {
      try {
        const success = await removeTransaction(id);
        if (success) {
          refreshStats();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleEdit = (transaction: any) => {
    setEditingTransaction(transaction);
    setFormData({
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount,
      date: transaction.date,
      animalId: transaction.animalId || '',
      counterpartyName: transaction.counterpartyName || '',
      paymentMethod: transaction.paymentMethod || 'cash',
      reference: transaction.reference || '',
      notes: transaction.notes || '',
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      type: 'income',
      category: 'animal_sale',
      amount: 3500,
      date: new Date().toISOString().slice(0, 10),
      animalId: '',
      counterpartyName: '',
      paymentMethod: 'cash',
      reference: '',
      notes: '',
    });
    setEditingTransaction(null);
  };

  const filteredTransactions = transactions.filter((t: any) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    return true;
  });

  const totalIncome = getIncomeTotal();
  const totalExpense = getExpenseTotal();
  const netBalance = getBalance();

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slideUp">
        <div>
          <h2 className="text-2xl font-bold tracking-tight gradient-text">
            {t('nav.finance_dashboard')}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('finance.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600 px-4 py-2.5 rounded-xl text-xs font-medium transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('finance.new_transaction')}</span>
          </button>
          <button
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 px-3 py-2.5 rounded-xl text-xs font-medium transition-all hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/25 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t('common.export')}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-card border border-border/50 rounded-2xl p-4 shadow-md card-hover animate-slideIn" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Filter className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-medium text-muted-foreground">{t('finance.filters')}</span>
        </div>
        <select
          className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-border/50 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
        >
          <option value="all">{t('finance.all_types')}</option>
          <option value="income">{t('finance.income_only')}</option>
          <option value="expense">{t('finance.expense_only')}</option>
        </select>
        <select
          className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-border/50 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">{t('finance.all_categories')}</option>
          {[...categories.income, ...categories.expense].map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-md card-hover flex items-center justify-between animate-slideIn" style={{ animationDelay: '200ms' }}>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('finance.total_income')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-emerald-500 tabular-nums gradient-text">
                +{totalIncome.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 text-emerald-500 border border-emerald-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-md card-hover flex items-center justify-between animate-slideIn" style={{ animationDelay: '250ms' }}>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('finance.total_expenses')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-red-500 tabular-nums">
                -{totalExpense.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-br from-red-500/10 to-pink-500/10 text-red-500 border border-red-500/20">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-md card-hover flex items-center justify-between animate-slideIn" style={{ animationDelay: '300ms' }}>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('finance.balance')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span
                className={`text-2xl font-bold tracking-tight tabular-nums ${
                  netBalance >= 0 ? 'text-emerald-500' : 'text-red-500'
                }`}
              >
                {netBalance.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 text-indigo-500 border border-indigo-500/20">
            <Coins className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-md animate-slideIn" style={{ animationDelay: '400ms' }}>
        <div className="p-4 border-b border-border/50 flex items-center justify-between bg-gradient-to-r from-indigo-500/5 to-purple-500/5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {t('finance.history')} ({filteredTransactions.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-b border-border/50 text-muted-foreground font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 text-start">{t('finance.table_date')}</th>
                <th className="px-4 py-3 text-start">{t('finance.table_type')}</th>
                <th className="px-4 py-3 text-start">{t('finance.table_category')}</th>
                <th className="px-4 py-3 text-start">{t('finance.table_counterparty')}</th>
                <th className="px-4 py-3 text-start">{t('finance.table_payment')}</th>
                <th className="px-4 py-3 text-start">{t('finance.table_reference')}</th>
                <th className="px-4 py-3 text-end">{t('finance.table_amount')}</th>
                <th className="px-4 py-3 text-center">{t('finance.table_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    <Coins className="w-8 h-8 mx-auto mb-2 opacity-40 text-indigo-500" />
                    <p className="font-medium">{t('finance.no_transactions')}</p>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction, idx) => (
                  <tr key={transaction.id} className="hover:bg-indigo-500/5 transition-all animate-slideIn" style={{ animationDelay: `${500 + idx * 30}ms` }}>
                    <td className="px-4 py-3 font-mono text-muted-foreground tabular-nums">
                      {transaction.date}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                          transaction.type === 'income'
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-500 border border-red-500/20'
                        }`}
                      >
                        {transaction.type === 'income' ? t('finance.income_label') : t('finance.expense_label')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {[...categories.income, ...categories.expense].find((c) => c.value === transaction.category)?.label || transaction.category}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{transaction.counterpartyName || '-'}</td>
                    <td className="px-4 py-3 text-muted-foreground capitalize">{transaction.paymentMethod || '-'}</td>
                    <td className="px-4 py-3 text-muted-foreground font-mono">{transaction.reference || '-'}</td>
                    <td
                      className={`px-4 py-3 text-end font-bold tabular-nums ${
                        transaction.type === 'income' ? 'text-emerald-500' : 'text-red-500'
                      }`}
                    >
                      {transaction.type === 'income' ? '+' : '-'}
                      {transaction.amount?.toLocaleString()} {t('common.currency')}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center space-x-1 rtl:space-x-reverse">
                        <button
                          onClick={() => handleEdit(transaction)}
                          className="p-1 text-muted-foreground hover:text-indigo-500 transition-colors cursor-pointer hover:scale-110"
                          title={t('finance.edit_title')}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(transaction.id)}
                          className="p-1 text-muted-foreground hover:text-red-500 transition-colors cursor-pointer hover:scale-110"
                          title={t('finance.delete_title')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Coins className="w-4 h-4 text-primary" />
                <span>{editingTransaction ? t('finance.edit_transaction') : t('finance.new_transaction')}</span>
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={editingTransaction ? handleUpdate : handleCreate} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">{t('finance.transaction_success')}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('finance.type_label')}
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'income' | 'expense' })}
                  >
                    <option value="income">{t('finance.income_option')}</option>
                    <option value="expense">{t('finance.expense_option')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('finance.amount_label', { currency: t('common.currency') })}
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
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
                  {t('finance.category_label')}
                </label>
                <select
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {formData.type === 'income'
                    ? categories.income.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))
                    : categories.expense.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('finance.date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('finance.payment_label')}
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  >
                    <option value="cash">{t('finance.cash_option')}</option>
                    <option value="bank_transfer">{t('finance.bank_option')}</option>
                    <option value="check">{t('finance.check_option')}</option>
                    <option value="credit">{t('finance.credit_option')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('finance.counterparty_label')}
                </label>
                <input
                  type="text"
                  placeholder={t('finance.counterparty_placeholder')}
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.counterpartyName}
                  onChange={(e) => setFormData({ ...formData, counterpartyName: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('finance.reference_label')}
                </label>
                <input
                  type="text"
                  placeholder={t('finance.reference_placeholder')}
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-mono"
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('finance.notes_label')}
                </label>
                <textarea
                  rows={2}
                  placeholder={t('finance.notes_placeholder')}
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary resize-none"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-xl text-xs font-medium hover:from-indigo-600 hover:to-purple-600 transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t('common.saving')}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{editingTransaction ? t('finance.update') : t('common.save')}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};