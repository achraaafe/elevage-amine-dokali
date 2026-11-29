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
import { AnimalSelect } from '../../components/AnimalSelect';
import { useAnimalsStore } from '../../store/useAnimalsStore';
import { useWeightsStore } from '../../store/useWeightsStore';

export const WeightsView: React.FC = () => {
  const { t } = useTranslation();
  const { animals, fetchAnimals, updateAnimalData } = useAnimalsStore();
  const { weights, fetchWeights, addWeight } = useWeightsStore();
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    animalId: '',
    weight: 45,
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  useEffect(() => {
    fetchAnimals();
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecordWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!formData.animalId) {
      setFormError(t('weights.select_animal'));
      return;
    }
    
    if (!formData.weight || formData.weight <= 0) {
      setFormError(t('weights.weight_required'));
      return;
    }

    setFormLoading(true);
    console.log('Enregistrement du poids:', formData);

    try {
      const success = await addWeight({
        animalId: formData.animalId,
        weight: parseFloat(formData.weight.toString()),
        date: formData.date,
        notes: formData.notes,
      });

      console.log('Réponse addWeight:', success);

      if (success) {
        // Update the animal's currentWeight in the store
        await updateAnimalData(formData.animalId, { currentWeight: parseFloat(formData.weight.toString()) });
        
        setFormSuccess(true);
        setTimeout(() => {
          setIsModalOpen(false);
          setFormSuccess(false);
          setFormData({
            animalId: '',
            weight: 45,
            date: new Date().toISOString().slice(0, 10),
            notes: '',
          });
        }, 1500);
      } else {
        setFormError(t('weights.weight_error'));
      }
    } catch (err: any) {
      console.error('Erreur lors de l\'enregistrement:', err);
      setFormError(err.message || t('weights.unknown_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const filteredAnimals = selectedAnimalId === 'all'
    ? animals
    : animals.filter((a) => a.id.toString() === selectedAnimalId);

  // Compute average flock weight
  const activeAnimalsWithWeight = animals.filter((a) => a.status === 'active' && (a.currentWeight || 0) > 0);
  const avgWeight = activeAnimalsWithWeight.length > 0
    ? (activeAnimalsWithWeight.reduce((sum, a) => sum + (a.currentWeight || 0), 0) / activeAnimalsWithWeight.length).toFixed(1)
    : '0';

  const heaviestAnimal = activeAnimalsWithWeight.reduce(
    (max, a) => ((a.currentWeight || 0) > ((max?.currentWeight || 0)) ? a : max),
    null as any
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <Scale className="w-5 h-5 text-primary" />
            <span>{t('weights.title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('weights.subtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t('weights.add_weight')}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('weights.avg_flock_weight')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {avgWeight}
              </span>
              <span className="text-xs text-muted-foreground">{t('common.kg')} / {t('animals.heads_count')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('weights.heaviest')}</p>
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
            <p className="text-xs font-medium text-muted-foreground">{t('weights.aid_target')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                65 - 85
              </span>
              <span className="text-xs text-muted-foreground">{t('common.kg')} ({t('weights.ram_sardi')})</span>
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
            {t('weights.last_weights')}
          </h3>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <label className="text-xs text-muted-foreground">{t('weights.filter_animal')}:</label>
            <select
              className="bg-accent/40 border border-border rounded-lg px-2.5 py-1 text-xs focus:outline-hidden"
              value={selectedAnimalId}
              onChange={(e) => setSelectedAnimalId(e.target.value)}
            >
              <option value="all">{t('weights.all_animals')}</option>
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
                <th className="px-4 py-3 text-start">{t('weights.table_tag')}</th>
                <th className="px-4 py-3 text-start">{t('weights.table_sex')}</th>
                <th className="px-4 py-3 text-start">{t('weights.table_last_weight')}</th>
                <th className="px-4 py-3 text-start">{t('weights.table_evaluation')}</th>
                <th className="px-4 py-3 text-end">{t('weights.table_quick_action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAnimals.map((animal) => {
                const isHeavy = (animal.currentWeight || 0) >= 70;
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
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">Poids enregistré avec succès !</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Sélectionner l'animal *
                </label>
                <AnimalSelect
                  value={formData.animalId}
                  onChange={(value) => setFormData({ ...formData, animalId: value })}
                  placeholder="-- Choisir un mouton / agneau --"
                />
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
                  disabled={formLoading}
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-xl text-xs font-medium hover:from-indigo-600 hover:to-purple-600 transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Enregistrer le poids</span>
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
