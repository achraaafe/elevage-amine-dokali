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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <Wheat className="w-5 h-5 text-warning" />
            <span>{t('feeding.page_title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('feeding.page_subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsNewFeedModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3.5 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>{t('feeding.add_custom_feed')}</span>
          </button>
          <button
            onClick={() => {
              setModalMode('consume');
              setIsStockModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
            <span>{t('feeding.ration_out')}</span>
          </button>
          <button
            onClick={() => {
              setModalMode('add');
              setIsStockModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('feeding.stock_in')}</span>
          </button>
        </div>
      </div>

      {/* Critical Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start space-x-3 rtl:space-x-reverse">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-foreground">
              {t('feeding.stock_alert')}{lowStockItems.length} {t('feeding.alerts_label')}
            </p>
            <p className="text-muted-foreground mt-0.5">
              {t('feeding.feeds_concerned')}{lowStockItems.map((i) => i.name).join(', ')}.
            </p>
          </div>
        </div>
      )}

      {/* Overall Stock Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('feeding.total_stock')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {totalStockTons}
              </span>
              <span className="text-xs text-muted-foreground">{t('feeding.tonnes_label', { kg: totalStockKg.toLocaleString() })}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-warning/10 text-warning">
            <Wheat className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('feeding.feeds_managed')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {items.length}
              </span>
              <span className="text-xs text-muted-foreground">{t('feeding.feed_types')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('feeding.critical_thresholds')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span
                className={`text-2xl font-bold tracking-tight tabular-nums ${
                  lowStockItems.length > 0 ? 'text-destructive' : 'text-success'
                }`}
              >
                {lowStockItems.length === 0 ? t('feeding.none_label') : `${lowStockItems.length} ${t('feeding.alerts_label')}`}
              </span>
              <span className="text-xs text-muted-foreground">{t('feeding.below_min')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-accent text-foreground">
            <Calendar className="w-5 h-5" />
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
              className="bg-card border border-border rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4 relative group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">{item.name}</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {t('feeding.cost_estimate', { price: item.unitCostPerKg })}
                  </p>
                </div>

                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isLow
                        ? 'bg-destructive/15 text-destructive animate-pulse'
                        : 'bg-success/15 text-success'
                    }`}
                  >
                    {(item.quantityKg || 0) <= (item.minThresholdKg || 0) ? t('feeding.stock_critical') : t('feeding.stock_available')}
                  </span>
                  <button
                    onClick={() => handleDeleteFeed(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-opacity cursor-pointer"
                    title={t('feeding.delete_feed_title')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-foreground tabular-nums text-base">
                    {item.quantityKg.toLocaleString()} {t('common.kg')}
                  </span>
                  <span className="text-muted-foreground text-[11px]">
                    {t('feeding.min_threshold', { value: item.minThresholdKg })}
                  </span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isLow ? 'bg-destructive' : 'bg-warning'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span className="text-[11px]">{t('feeding.last_entry', { date: item.lastRestocked })}</span>
                <button
                  onClick={() => {
                    setSelectedFeedId(item.id);
                    setModalMode('consume');
                    setIsStockModalOpen(true);
                  }}
                  className="text-primary hover:underline font-semibold cursor-pointer text-xs"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Wheat className="w-4 h-4 text-warning" />
                <span>
                  {modalMode === 'add' ? t('feeding.restock_title') : t('feeding.distribute_title')}
                </span>
              </h3>
              <button
                onClick={() => setIsStockModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateStock} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">{t('feeding.stock_updated_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('feeding.feed_type_label')}
                </label>
                <select
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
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
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {modalMode === 'add' ? t('feeding.quantity_added') : t('feeding.quantity_consumed')}
                </label>
                <input
                  type="number"
                  min="1"
                  step="5"
                  required
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold tabular-nums text-sm"
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsStockModalOpen(false)}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>{t('feeding.create_custom_title')}</span>
              </h3>
              <button
                onClick={() => setIsNewFeedModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewFeed} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">{t('feeding.feed_created_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('feeding.feed_name_label')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('feeding.feed_name_placeholder')}
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={newFeedForm.name}
                  onChange={(e) => setNewFeedForm({ ...newFeedForm, name: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('feeding.initial_stock')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                    value={newFeedForm.quantityKg}
                    onChange={(e) => setNewFeedForm({ ...newFeedForm, quantityKg: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('feeding.price_per_kg')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                    value={newFeedForm.unitCostPerKg}
                    onChange={(e) => setNewFeedForm({ ...newFeedForm, unitCostPerKg: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('feeding.stock_alert_threshold')}
                </label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                  value={newFeedForm.minThresholdKg}
                  onChange={(e) => setNewFeedForm({ ...newFeedForm, minThresholdKg: parseFloat(e.target.value) || 0 })}
                />
                <p className="text-[10px] text-muted-foreground mt-1">
                  {t('feeding.alert_explanation')}
                </p>
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsNewFeedModalOpen(false)}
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
