import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Wheat,
  Plus,
  Minus,
  AlertTriangle,
  Package,
  Calendar,
  X,
  Check,
  TrendingDown,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useStockStore } from '../../store/useStockStore';

export const FeedingView: React.FC = () => {
  const { t } = useTranslation();
  const { items, fetchStock, updateStockItem, addStockItem, deleteStockItem, recordMovement } = useStockStore();
  const [loading, setLoading] = useState(true);
  const [selectedFeedId, setSelectedFeedId] = useState<string | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isNewFeedModalOpen, setIsNewFeedModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'consume'>('consume');
  const [quantityInput, setQuantityInput] = useState<number>(50);
  const [costPerKg, setCostPerKg] = useState<number>(0);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Custom feed creation state
  const [newFeedForm, setNewFeedForm] = useState({
    name: '',
    type: 'grain' as const,
    quantityKg: 500,
    unitCostPerKg: 3.0,
    minThresholdKg: 200,
  });

  useEffect(() => {
    fetchStock();
    setLoading(false);
  }, []);

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!quantityInput || quantityInput <= 0) {
      setFormError(t('feeding.invalid_quantity'));
      return;
    }

    if (!selectedFeedId) {
      setFormError(t('feeding.select_item'));
      return;
    }

    const item = items.find((i) => i.id === selectedFeedId);
    if (!item) {
      setFormError(t('feeding.item_not_found'));
      return;
    }

    setFormLoading(true);
    console.log('Mise à jour du stock:', { selectedFeedId, quantityInput, modalMode });

    const newQty = modalMode === 'add'
      ? item.quantityKg + quantityInput
      : Math.max(0, item.quantityKg - quantityInput);

    const updatedItem = {
      ...item,
      quantityKg: newQty,
      lastRestocked: modalMode === 'add' ? new Date().toISOString().slice(0, 10) : item.lastRestocked,
    };

    try {
      const success = await updateStockItem(selectedFeedId, updatedItem);
      if (success) {
        // Record the movement
        recordMovement({
          feedId: selectedFeedId,
          type: modalMode === 'add' ? 'in' : 'out',
          quantity: quantityInput,
          costPerKg: modalMode === 'add' ? costPerKg : undefined,
          date: new Date().toISOString().slice(0, 10),
          notes: modalMode === 'add' ? t('feeding.restock') : t('feeding.consumption'),
        });
        
        setFormSuccess(true);
        setTimeout(() => {
          setIsStockModalOpen(false);
          setFormSuccess(false);
          setQuantityInput(50);
          setCostPerKg(0);
        }, 1500);
      } else {
        setFormError(t('feeding.stock_update_error'));
      }
    } catch (e: any) {
      setFormError(e.message || t('feeding.generic_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleCreateNewFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    if (!newFeedForm.name || !newFeedForm.quantityKg || !newFeedForm.unitCostPerKg) {
      setFormError(t('feeding.fill_required'));
      return;
    }

    setFormLoading(true);
    console.log('Création nouvel aliment:', newFeedForm);

    try {
      const success = await addStockItem({
        name: newFeedForm.name,
        type: newFeedForm.type,
        quantityKg: newFeedForm.quantityKg,
        unitCostPerKg: newFeedForm.unitCostPerKg,
        minThresholdKg: newFeedForm.minThresholdKg,
        lastRestocked: new Date().toISOString().slice(0, 10),
      });

      if (success) {
        setFormSuccess(true);
        setTimeout(() => {
          setIsNewFeedModalOpen(false);
          setFormSuccess(false);
          setNewFeedForm({
            name: '',
            type: 'grain',
            quantityKg: 500,
            unitCostPerKg: 3.0,
            minThresholdKg: 200,
          });
        }, 1500);
      } else {
        setFormError(t('feeding.create_feed_error'));
      }
    } catch (e: any) {
      setFormError(e.message || t('feeding.generic_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteFeed = async (id: string) => {
    if (!confirm(t('feeding.delete_confirm'))) return;

    setFormLoading(true);
    try {
      const success = await deleteStockItem(id);
      if (!success) {
        setFormError(t('feeding.delete_error'));
      }
    } catch (e: any) {
      setFormError(e.message || t('feeding.generic_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const lowStockItems = items.filter((item) => item.quantityKg <= item.minThresholdKg);
  const totalStockKg = items.reduce((sum, item) => sum + item.quantityKg, 0);
  const totalStockTons = (totalStockKg / 1000).toFixed(2);

  return (
    <div className="space-y-6 animate-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
            <span style={{ color: 'var(--ac)' }}>
              <Wheat className="w-5 h-5" />
            </span>
            <span>{t('feeding.page_title')}</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('feeding.page_subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsNewFeedModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            style={{
              background: 'var(--s2)',
              border: '1px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--ac)' }} />
            <span>{t('feeding.add_custom_feed')}</span>
          </button>
          <button
            onClick={() => {
              setModalMode('consume');
              setIsStockModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            <Minus className="w-3.5 h-3.5" />
            <span>{t('feeding.ration_out')}</span>
          </button>
          <button
            onClick={() => {
              setModalMode('add');
              setIsStockModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
              color: 'var(--btx)',
              boxShadow: '0 6px 18px -6px var(--ac)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('feeding.stock_in')}</span>
          </button>
        </div>
      </div>

      {/* Critical Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="rounded-xl p-4 flex items-start space-x-3 rtl:space-x-reverse" style={{ background: 'rgba(245, 158, 11, 0.13)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#F59E0B' }} />
          <div className="text-xs">
            <p className="font-bold" style={{ color: 'var(--ink)' }}>
              {t('feeding.stock_alert')}{lowStockItems.length} {t('feeding.alerts_label')}
            </p>
            <p className="mt-0.5" style={{ color: 'var(--mut)' }}>
              {t('feeding.feeds_concerned')}{lowStockItems.map((i) => i.name).join(', ')}.
            </p>
          </div>
        </div>
      )}

      {/* Overall Stock Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div 
          className="rounded-xl p-5 flex items-center justify-between transition-all duration-200 hover:-translate-y-1"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('feeding.total_stock')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--ink)' }}>
                {totalStockTons}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('feeding.tonnes_label', { kg: totalStockKg.toLocaleString() })}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(245, 158, 11, 0.13)' }}>
            <Wheat className="w-5 h-5" style={{ color: '#F59E0B' }} />
          </div>
        </div>

        <div 
          className="rounded-xl p-5 flex items-center justify-between transition-all duration-200 hover:-translate-y-1"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('feeding.feeds_managed')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--ink)' }}>
                {items.length}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('feeding.feed_types')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'var(--acs)' }}>
            <Package className="w-5 h-5" style={{ color: 'var(--ac)' }} />
          </div>
        </div>

        <div 
          className="rounded-xl p-5 flex items-center justify-between transition-all duration-200 hover:-translate-y-1"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('feeding.critical_thresholds')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span
                className="text-2xl font-bold tracking-tight tabular-nums"
                style={{ color: lowStockItems.length > 0 ? '#EF4444' : '#22C55E' }}
              >
                {lowStockItems.length === 0 ? t('feeding.none_label') : `${lowStockItems.length} ${t('feeding.alerts_label')}`}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('feeding.below_min')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'var(--s2)' }}>
            <Calendar className="w-5 h-5" style={{ color: 'var(--ink)' }} />
          </div>
        </div>
      </div>

      {/* Feed Inventory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const isLow = item.quantityKg <= item.minThresholdKg;
          const maxCapacity = Math.max(item.quantityKg * 1.5, item.minThresholdKg * 3);
          const percent = Math.min(100, Math.round((item.quantityKg / maxCapacity) * 100));

          return (
            <div
              key={item.id}
              className="p-5 rounded-xl flex flex-col justify-between space-y-4 relative group transition-all duration-200 hover:-translate-y-1"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                boxShadow: 'var(--sh)',
                backdropFilter: 'blur(10px) saturate(150%)',
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{item.name}</h3>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--mut)' }}>
                    {t('feeding.cost_estimate', { price: item.unitCostPerKg })}
                  </p>
                </div>

                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      background: isLow ? 'rgba(239, 68, 68, 0.13)' : 'rgba(34, 197, 94, 0.13)',
                      color: isLow ? '#EF4444' : '#22C55E',
                    }}
                  >
                    {(item.quantityKg || 0) <= (item.minThresholdKg || 0) ? t('feeding.stock_critical') : t('feeding.stock_available')}
                  </span>
                  <button
                    onClick={() => handleDeleteFeed(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 transition-opacity cursor-pointer"
                    style={{ color: 'var(--mut)' }}
                    title={t('feeding.delete_feed_title')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold tabular-nums text-base" style={{ color: 'var(--ink)' }}>
                    {item.quantityKg.toLocaleString()} {t('common.kg')}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--mut)' }}>
                    {t('feeding.min_threshold', { value: item.minThresholdKg })}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--s2)' }}>
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${percent}%`,
                      background: isLow ? '#EF4444' : '#F59E0B',
                    }}
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between text-xs" style={{ borderTop: '1px solid var(--line)', color: 'var(--mut)' }}>
                <span className="text-[11px]">{t('feeding.last_entry', { date: item.lastRestocked })}</span>
                <button
                  onClick={() => {
                    setSelectedFeedId(item.id);
                    setModalMode('consume');
                    setIsStockModalOpen(true);
                  }}
                  className="font-semibold cursor-pointer text-xs"
                  style={{ color: 'var(--ac)' }}
                >
                  {t('feeding.distribute_ration')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL 1: SORTIE RATION OU ENTRÉE STOCK */}
      {isStockModalOpen && (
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
                  <Wheat className="w-4 h-4" />
                </span>
                <span>
                  {modalMode === 'add' ? t('feeding.restock_title') : t('feeding.distribute_title')}
                </span>
              </h3>
              <button
                onClick={() => setIsStockModalOpen(false)}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateStock} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('feeding.stock_updated_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('feeding.feed_type_label')}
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
                  value={selectedFeedId || ''}
                  onChange={(e) => setSelectedFeedId(e.target.value || null)}
                >
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({t('common.status')}: {item.quantityKg} {t('common.kg')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {modalMode === 'add' ? t('feeding.quantity_added') : t('feeding.quantity_consumed')}
                </label>
                <input
                  type="number"
                  min="1"
                  step="5"
                  required
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all font-bold tabular-nums text-sm"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setIsStockModalOpen(false)}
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
                      <span>{t('feeding.confirm')}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CRÉER UN ALIMENT PERSONNALISÉ (ÉCRITURE LIBRE) */}
      {isNewFeedModalOpen && (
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
                  <Sparkles className="w-4 h-4" />
                </span>
                <span>{t('feeding.create_custom_title')}</span>
              </h3>
              <button
                onClick={() => setIsNewFeedModalOpen(false)}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewFeed} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('feeding.feed_created_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('feeding.feed_name_label')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('feeding.feed_name_placeholder')}
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={newFeedForm.name}
                  onChange={(e) => setNewFeedForm({ ...newFeedForm, name: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('feeding.initial_stock')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all tabular-nums"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={newFeedForm.quantityKg}
                    onChange={(e) => setNewFeedForm({ ...newFeedForm, quantityKg: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('feeding.price_per_kg')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all tabular-nums"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={newFeedForm.unitCostPerKg}
                    onChange={(e) => setNewFeedForm({ ...newFeedForm, unitCostPerKg: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('feeding.stock_alert_threshold')}
                </label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all tabular-nums"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={newFeedForm.minThresholdKg}
                  onChange={(e) => setNewFeedForm({ ...newFeedForm, minThresholdKg: parseFloat(e.target.value) || 0 })}
                />
                <p className="text-[10px] mt-1" style={{ color: 'var(--mut)' }}>
                  {t('feeding.alert_explanation')}
                </p>
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setIsNewFeedModalOpen(false)}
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
                      <span>{t('feeding.add_to_stock')}</span>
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
