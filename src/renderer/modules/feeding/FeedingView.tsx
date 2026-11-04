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
  Trash2,
  Sparkles,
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

  // Modal states for stock update
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'consume'>('consume');
  const [selectedFeedId, setSelectedFeedId] = useState<number>(1);
  const [quantityInput, setQuantityInput] = useState<number>(50);

  // Modal state for creating a custom new feed
  const [isNewFeedModalOpen, setIsNewFeedModalOpen] = useState(false);
  const [newFeedForm, setNewFeedForm] = useState({
    name: '',
    quantityKg: 500,
    unitCostPerKg: 3.0,
    minThresholdKg: 200,
  });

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

    setIsStockModalOpen(false);
    setQuantityInput(50);
  };

  const handleCreateCustomFeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedForm.name.trim()) return;

    const newFeed: FeedItem = {
      id: Date.now(),
      name: newFeedForm.name.trim(),
      quantityKg: parseFloat(newFeedForm.quantityKg.toString()) || 0,
      unitCostPerKg: parseFloat(newFeedForm.unitCostPerKg.toString()) || 0,
      minThresholdKg: parseFloat(newFeedForm.minThresholdKg.toString()) || 100,
      lastRestocked: new Date().toISOString().slice(0, 10),
    };

    setFeedItems((prev) => [...prev, newFeed]);
    setIsNewFeedModalOpen(false);
    setNewFeedForm({
      name: '',
      quantityKg: 500,
      unitCostPerKg: 3.0,
      minThresholdKg: 200,
    });
  };

  const handleDeleteFeed = (id: number) => {
    if (window.confirm('Voulez-vous vraiment supprimer cet aliment de la liste ?')) {
      setFeedItems((prev) => prev.filter((item) => item.id !== id));
    }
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
            Suivi personnalisé de vos aliments (orge, luzerne, son, concentré ou tout aliment sur mesure)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsNewFeedModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3.5 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>+ Ajouter un aliment personnalisé</span>
          </button>
          <button
            onClick={() => {
              setModalMode('consume');
              setIsStockModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
            <span>Sortie ration</span>
          </button>
          <button
            onClick={() => {
              setModalMode('add');
              setIsStockModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Entrée stock</span>
          </button>
        </div>
      </div>

      {/* Critical Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start space-x-3 rtl:space-x-reverse">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-foreground">
              Alerte Réserve : {lowStockItems.length} aliment(s) sous le seuil d'alerte !
            </p>
            <p className="text-muted-foreground mt-0.5">
              Aliments concernés : {lowStockItems.map((i) => i.name).join(', ')}. Prévoir une commande pour éviter la rupture.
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
            <p className="text-xs font-medium text-muted-foreground">Nombre d'Aliments Gérés</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {feedItems.length}
              </span>
              <span className="text-xs text-muted-foreground">types d'aliments</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <Package className="w-5 h-5" />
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
          <div className="p-3 rounded-xl bg-accent text-foreground">
            <Calendar className="w-5 h-5" />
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
              className="bg-card border border-border rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4 relative group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">{item.name}</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Coût estimé : ~{item.unitCostPerKg} MAD/kg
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
                    {isLow ? 'Stock critique' : 'Disponible'}
                  </span>
                  <button
                    onClick={() => handleDeleteFeed(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-opacity cursor-pointer"
                    title="Supprimer cet aliment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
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
                    setIsStockModalOpen(true);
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

      {/* MODAL 1: SORTIE RATION OU ENTRÉE STOCK */}
      {isStockModalOpen && (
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
                onClick={() => setIsStockModalOpen(false)}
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
                  onClick={() => setIsStockModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirmer</span>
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
                <span>Créer un aliment personnalisé</span>
              </h3>
              <button
                onClick={() => setIsNewFeedModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomFeed} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Nom de l'aliment (Écrivez ce que vous voulez) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Maïs concassé, Tourteau de soja, Mélange maison..."
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={newFeedForm.name}
                  onChange={(e) => setNewFeedForm({ ...newFeedForm, name: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Stock initial (kg)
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
                    Prix au kg (MAD)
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
                  Seuil d'alerte de stock bas (kg)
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
                  L'application affichera une alerte dès que votre stock descendra en dessous de ce seuil.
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
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Ajouter au stock</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
