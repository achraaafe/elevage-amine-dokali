import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Scale,
  TrendingUp,
  Plus,
  Calendar,
  X,
  Check,
  Search,
  Filter,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';

export const WeightsView: React.FC = () => {
  const { t } = useTranslation();
  const [animals, setAnimals] = useState<any[]>([]);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('all');
  const [weightsList, setWeightsList] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    animalId: '',
    weight: 45,
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (window.api) {
        const animalsRes = await window.api.getAnimals();
        if (animalsRes.success) {
          setAnimals(animalsRes.data || []);
        }

        // Fetch weights
        const weightsRes = await window.api.getWeights(0);
        if (weightsRes.success) {
          setWeightsList(weightsRes.data || []);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.animalId || !formData.weight) return;

    try {
      if (window.api) {
        const res = await window.api.recordWeight({
          animalId: parseInt(formData.animalId),
          weight: parseFloat(formData.weight.toString()),
          date: formData.date,
          notes: formData.notes,
        });

        if (res.success) {
          setIsModalOpen(false);
          setFormData({
            animalId: '',
            weight: 45,
            date: new Date().toISOString().slice(0, 10),
            notes: '',
          });
          loadData();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAnimals = selectedAnimalId === 'all'
    ? animals
    : animals.filter((a) => a.id.toString() === selectedAnimalId);

  // Compute average flock weight
  const activeAnimalsWithWeight = animals.filter((a) => a.status === 'active' && a.currentWeight > 0);
  const avgWeight = activeAnimalsWithWeight.length > 0
    ? (activeAnimalsWithWeight.reduce((sum, a) => sum + a.currentWeight, 0) / activeAnimalsWithWeight.length).toFixed(1)
    : '0';

  const heaviestAnimal = activeAnimalsWithWeight.reduce(
    (max, a) => (a.currentWeight > (max?.currentWeight || 0) ? a : max),
    null as any
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <Scale className="w-5 h-5 text-primary" />
            <span>Suivi des Pesées & Croissance (GMQ)</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Contrôle de l'engraissement, croissance des agneaux Sardi et suivi du Gain Moyen Quotidien
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Enregistrer une pesée</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Poids Moyen du Cheptel</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {avgWeight}
              </span>
              <span className="text-xs text-muted-foreground">kg / tête</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Plus lourd spécimen</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-success tabular-nums">
                {heaviestAnimal ? heaviestAnimal.currentWeight : 0}
              </span>
              <span className="text-xs text-muted-foreground">
                kg {heaviestAnimal?.name ? `(${heaviestAnimal.name})` : ''}
              </span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-success/10 text-success">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Objectif Moyen Aïd</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                65 - 85
              </span>
              <span className="text-xs text-muted-foreground">kg (Bélier Sardi)</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-warning/10 text-warning">
            <SheepIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Derniers poids enregistrés par animal
          </h3>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <label className="text-xs text-muted-foreground">Filtrer par animal :</label>
            <select
              className="bg-accent/40 border border-border rounded-lg px-2.5 py-1 text-xs focus:outline-hidden"
              value={selectedAnimalId}
              onChange={(e) => setSelectedAnimalId(e.target.value)}
            >
              <option value="all">Tous les animaux</option>
              {animals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.tagNumber} {a.name ? `(${a.name})` : ''} - {a.currentWeight}kg
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 text-start">Boucle & Identification</th>
                <th className="px-4 py-3 text-start">Sexe / Catégorie</th>
                <th className="px-4 py-3 text-start">Dernier poids mesuré</th>
                <th className="px-4 py-3 text-start">Évaluation conformation</th>
                <th className="px-4 py-3 text-end">Action rapide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAnimals.map((animal) => {
                const isHeavy = animal.currentWeight >= 70;
                return (
                  <tr key={animal.id} className="hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-semibold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                      <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        {animal.sex}
                      </div>
                      <div>
                        <span className="font-mono">{animal.tagNumber}</span>
                        {animal.name && <span className="text-muted-foreground ms-2 text-[11px]">({animal.name})</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {animal.sex === 'M' ? 'Bélier / Mâle' : 'Brebis / Femelle'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-foreground tabular-nums text-sm">
                        {animal.currentWeight || 0} kg
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isHeavy
                            ? 'bg-success/15 text-success'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {isHeavy ? 'Excellente corpulence Sardi' : 'Poids standard'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <button
                        onClick={() => {
                          setFormData({
                            animalId: animal.id.toString(),
                            weight: animal.currentWeight || 50,
                            date: new Date().toISOString().slice(0, 10),
                            notes: '',
                          });
                          setIsModalOpen(true);
                        }}
                        className="text-primary hover:underline font-semibold cursor-pointer text-xs"
                      >
                        + Nouvelle pesée
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: NOUVELLE PESÉE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Scale className="w-4 h-4 text-primary" />
                <span>Enregistrer une pesée</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordWeight} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Sélectionner l'animal *
                </label>
                <select
                  required
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.animalId}
                  onChange={(e) => setFormData({ ...formData, animalId: e.target.value })}
                >
                  <option value="">-- Choisir un mouton / agneau --</option>
                  {animals.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.tagNumber} {a.name ? `(${a.name})` : ''} - Actuel: {a.currentWeight}kg
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Nouveau poids (kg) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold tabular-nums text-sm"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Date de la pesée
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Observations (alimentation, état de santé...)
                </label>
                <textarea
                  rows={2}
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
                  <span>Enregistrer le poids</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
