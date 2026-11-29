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
    <div className="space-y-6 animate-in">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            {t('nav.finance_dashboard')}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('finance.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-2.5 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
              color: 'var(--btx)',
              boxShadow: '0 6px 18px -6px var(--ac)',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>{t('finance.new_transaction')}</span>
          </button>
          <button
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3 py-2.5 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer"
            style={{
              background: 'var(--acs)',
              border: '1px solid var(--acs)',
              color: 'var(--ac)',
            }}
          >
            <Download className="w-4 h-4" />
            <span>{t('common.export')}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div 
        className="flex flex-wrap items-center gap-3 p-4 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          borderRadius: '1.125rem',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Filter className="w-4 h-4" style={{ color: 'var(--ac)' }} />
          <span className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('finance.filters')}</span>
        </div>
        <select
          className="text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
          style={{
            background: 'var(--s2)',
            border: '1px solid var(--line)',
            borderRadius: '0.75rem',
            padding: '0.5625rem 0.8125rem',
            color: 'var(--ink)',
          }}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
        >
          <option value="all">{t('finance.all_types')}</option>
          <option value="income">{t('finance.income_only')}</option>
          <option value="expense">{t('finance.expense_only')}</option>
        </select>
        <select
          className="text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
          style={{
            background: 'var(--s2)',
            border: '1px solid var(--line)',
            borderRadius: '0.75rem',
            padding: '0.5625rem 0.8125rem',
            color: 'var(--ink)',
          }}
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
        <div 
          className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1 flex items-center justify-between"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('finance.total_income')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--ac)' }}>
                +{totalIncome.toLocaleString()}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'var(--acs)' }}>
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--ac)' }} />
          </div>
        </div>

        <div 
          className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1 flex items-center justify-between"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('finance.total_expenses')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--clay)' }}>
                -{totalExpense.toLocaleString()}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(201, 91, 124, 0.13)' }}>
            <TrendingDown className="w-5 h-5" style={{ color: 'var(--clay)' }} />
          </div>
        </div>

        <div 
          className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1 flex items-center justify-between"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('finance.balance')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: netBalance >= 0 ? 'var(--ac)' : 'var(--clay)' }}>
                {netBalance.toLocaleString()}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('common.currency')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'var(--acs)' }}>
            <Coins className="w-5 h-5" style={{ color: 'var(--ac)' }} />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div 
        className="rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--line)', background: 'var(--s2)' }}>
          <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--mut)' }}>
            {t('finance.history')} ({filteredTransactions.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead style={{ background: 'var(--acs)', borderBottom: '1px solid var(--line)' }}>
              <tr>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_date')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_type')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_category')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_counterparty')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_payment')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_reference')}</th>
                <th className="px-4 py-3 text-end font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_amount')}</th>
                <th className="px-4 py-3 text-center font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('finance.table_actions')}</th>
              </tr>
            </thead>
            <tbody style={{ borderBottom: '1px solid var(--line)' }}>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center" style={{ color: 'var(--mut)' }}>
                    <Coins className="w-8 h-8 mx-auto mb-2 opacity-40" style={{ color: 'var(--ac)' }} />
                    <p className="font-medium">{t('finance.no_transactions')}</p>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction, idx) => (
                  <tr key={transaction.id} className="transition-all" style={{ borderBottom: '1px solid var(--line)' }}>
                    <td className="px-4 py-3 font-mono tabular-nums" style={{ color: 'var(--mut)' }}>
                      {transaction.date}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold"
                        style={{
                          background: transaction.type === 'income' ? 'var(--acs)' : 'rgba(201, 91, 124, 0.13)',
                          color: transaction.type === 'income' ? 'var(--ac)' : 'var(--clay)',
                        }}
                      >
                        {transaction.type === 'income' ? t('finance.income_label') : t('finance.expense_label')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--ink)' }}>
                      {[...categories.income, ...categories.expense].find((c) => c.value === transaction.category)?.label || transaction.category}
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>{transaction.counterpartyName || '-'}</td>
                    <td className="px-4 py-3 capitalize" style={{ color: 'var(--mut)' }}>{transaction.paymentMethod || '-'}</td>
                    <td className="px-4 py-3 font-mono" style={{ color: 'var(--mut)' }}>{transaction.reference || '-'}</td>
                    <td className="px-4 py-3 text-end font-bold tabular-nums" style={{ color: transaction.type === 'income' ? 'var(--ac)' : 'var(--clay)' }}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {transaction.amount?.toLocaleString()} {t('common.currency')}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center space-x-1 rtl:space-x-reverse">
                        <button
                          onClick={() => handleEdit(transaction)}
                          className="p-1 transition-colors cursor-pointer hover:scale-110"
                          style={{ color: 'var(--mut)' }}
                          title={t('finance.edit_title')}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(transaction.id)}
                          className="p-1 transition-colors cursor-pointer hover:scale-110"
                          style={{ color: 'var(--mut)' }}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}>
          <div 
            className="w-full max-w-md overflow-hidden transition-all duration-200"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              borderRadius: '1.125rem',
              boxShadow: 'var(--sh)',
            }}
          >
            <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--line)' }}>
              <h3 className="text-sm font-bold flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
                <span style={{ color: 'var(--ac)' }}>
                  <Coins className="w-4 h-4" />
                </span>
                <span>{editingTransaction ? t('finance.edit_transaction') : t('finance.new_transaction')}</span>
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={editingTransaction ? handleUpdate : handleCreate} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('finance.transaction_success')}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('finance.type_label')}
                  </label>
                  <select
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'income' | 'expense' })}
                  >
                    <option value="income">{t('finance.income_option')}</option>
                    <option value="expense">{t('finance.expense_option')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('finance.amount_label', { currency: t('common.currency') })}
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all tabular-nums font-bold"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('finance.category_label')}
                </label>
                <select
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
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
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('finance.date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('finance.payment_label')}
                  </label>
                  <select
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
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
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('finance.counterparty_label')}
                </label>
                <input
                  type="text"
                  placeholder={t('finance.counterparty_placeholder')}
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={formData.counterpartyName}
                  onChange={(e) => setFormData({ ...formData, counterpartyName: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('finance.reference_label')}
                </label>
                <input
                  type="text"
                  placeholder={t('finance.reference_placeholder')}
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all font-mono"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('finance.notes_label')}
                </label>
                <textarea
                  rows={2}
                  placeholder={t('finance.notes_placeholder')}
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all resize-none"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-all"
                  style={{
                    border: '1px solid var(--line)',
                    color: 'var(--mut)',
                    background: 'var(--s1)',
                  }}
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
                    color: 'var(--btx)',
                    boxShadow: '0 6px 18px -6px var(--ac)',
                  }}
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 rounded-full animate-spin" style={{ borderColor: 'rgba(255, 255, 255, 0.3)', borderTopColor: '#fff' }} />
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