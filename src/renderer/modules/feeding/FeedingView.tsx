import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Wheat,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle2,
  Package,
  Calendar,
  X,
  Check,
  TrendingDown,
} from 'lucide-react';

interface FeedItem {
  id: number;
  name: string;
  quantityKg: number;
  unitCostPerKg: number;
  minThresholdKg: number;
  lastRestocked: string;
}

const defaultFeeds: FeedItem[] = [
  { id: 1, name: 'Orge en grains (شعير)', quantityKg: 1850, unitCostPerKg: 3.5, minThresholdKg: 500, lastRestocked: '2026-10-25' },
  { id: 2, name: 'Foin de luzerne (فصة مجففة)', quantityKg: 920, unitCostPerKg: 2.8, minThresholdKg: 400, lastRestocked: '2026-10-28' },
  { id: 3, name: 'Paille de blé (تبن)', quantityKg: 2400, unitCostPerKg: 1.2, minThresholdKg: 600, lastRestocked: '2026-10-15' },
  { id: 4, name: 'Son de blé (نخالة)', quantityKg: 320, unitCostPerKg: 2.4, minThresholdKg: 350, lastRestocked: '2026-10-20' },
  { id: 5, name: 'Aliment concentré engraissement (علف مركب)', quantityKg: 650, unitCostPerKg: 4.2, minThresholdKg: 300, lastRestocked: '2026-11-01' },
];

export const FeedingView: React.FC = () => {
  const { t } = useTranslation();
  const [feedItems, setFeedItems] = useState<FeedItem[]>(() => {
    const saved = localStorage.getItem('sardi_feed_stock');
    return saved ? JSON.parse(saved) : defaultFeeds;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'consume'>('consume');
  const [selectedFeedId, setSelectedFeedId] = useState<number>(1);
  const [quantityInput, setQuantityInput] = useState<number>(50);

  useEffect(() => {
    localStorage.setItem('sardi_feed_stock', JSON.stringify(feedItems));
  }, [feedItems]);

  const handleUpdateStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quantityInput || quantityInput <= 0) return;

    setFeedItems((prev) =>
      prev.map((item) => {
        if (item.id === selectedFeedId) {
          const newQty = modalMode === 'add'
            ? item.quantityKg + quantityInput
            : Math.max(0, item.quantityKg - quantityInput);
          return {
            ...item,
            quantityKg: newQty,
            lastRestocked: modalMode === 'add' ? new Date().toISOString().slice(0, 10) : item.lastRestocked,
          };
        }
        return item;
      })
    );

    setIsModalOpen(false);
    setQuantityInput(50);
  };

  const totalStockKg = feedItems.reduce((sum, item) => sum + item.quantityKg, 0);
  const totalStockTons = (totalStockKg / 1000).toFixed(2);
  const lowStockItems = feedItems.filter((item) => item.quantityKg <= item.minThresholdKg);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <Wheat className="w-5 h-5 text-warning" />
            <span>Alimentation & Stock de Fourrage</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Suivi des réserves d'orge, foin, paille et concentré avec alertes automatiques de rupture
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            onClick={() => {
              setModalMode('consume');
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
            <span>Sortie ration quotidienne</span>
          </button>
          <button
            onClick={() => {
              setModalMode('add');
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Réapprovisionnement</span>
          </button>
        </div>
      </div>

      {/* Critical Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start space-x-3 rtl:space-x-reverse">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-foreground">
              Alerte Approvisionnement : {lowStockItems.length} aliment(s) sous le seuil minimal de sécurité !
            </p>
            <p className="text-muted-foreground mt-0.5">
              Aliments concernés : {lowStockItems.map((i) => i.name).join(', ')}. Prévoir une commande pour éviter la rupture de ration.
            </p>
          </div>
        </div>
      )}

      {/* Overall Stock Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Réserve Totale en Stock</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {totalStockTons}
              </span>
              <span className="text-xs text-muted-foreground">tonnes ({totalStockKg.toLocaleString()} kg)</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-warning/10 text-warning">
            <Wheat className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Autonomie Alimentaire Estimée</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-success tabular-nums">
                ~45
              </span>
              <span className="text-xs text-muted-foreground">jours d'avance</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-success/10 text-success">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Seuils Critiques</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span
                className={`text-2xl font-bold tracking-tight tabular-nums ${
                  lowStockItems.length > 0 ? 'text-destructive' : 'text-success'
                }`}
              >
                {lowStockItems.length === 0 ? 'Aucun' : `${lowStockItems.length} alerte(s)`}
              </span>
              <span className="text-xs text-muted-foreground">sous réserve mini</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <Package className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Feed Inventory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {feedItems.map((item) => {
          const isLow = item.quantityKg <= item.minThresholdKg;
          const maxCapacity = Math.max(item.quantityKg * 1.5, item.minThresholdKg * 3);
          const percent = Math.min(100, Math.round((item.quantityKg / maxCapacity) * 100));

          return (
            <div
              key={item.id}
              className="bg-card border border-border rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">{item.name}</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Coût estimé : ~{item.unitCostPerKg} MAD/kg
                  </p>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isLow
                      ? 'bg-destructive/15 text-destructive animate-pulse'
                      : 'bg-success/15 text-success'
                  }`}
                >
                  {isLow ? 'Stock critique' : 'Disponible'}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-foreground tabular-nums text-base">
                    {item.quantityKg.toLocaleString()} kg
                  </span>
                  <span className="text-muted-foreground text-[11px]">
                    Seuil mini : {item.minThresholdKg} kg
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
                <span className="text-[11px]">Dernière entrée : {item.lastRestocked}</span>
                <button
                  onClick={() => {
                    setSelectedFeedId(item.id);
                    setModalMode('consume');
                    setIsModalOpen(true);
                  }}
                  className="text-primary hover:underline font-semibold cursor-pointer text-xs"
                >
                  Distribuer ration
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: DISTRIBUTION OU RÉAPPROVISIONNEMENT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Wheat className="w-4 h-4 text-warning" />
                <span>
                  {modalMode === 'add' ? 'Réapprovisionner le stock' : 'Distribuer la ration quotidienne'}
                </span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateStock} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Type d'aliment *
                </label>
                <select
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={selectedFeedId}
                  onChange={(e) => setSelectedFeedId(parseInt(e.target.value))}
                >
                  {feedItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} (Stock actuel: {item.quantityKg} kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {modalMode === 'add' ? 'Quantité ajoutée (kg) *' : 'Quantité consommée (kg) *'}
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
                  <span>Confirmer l'opération</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
