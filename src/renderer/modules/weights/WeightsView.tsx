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
    <div className="space-y-6 animate-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
            <span style={{ color: 'var(--ac)' }}>
              <Scale className="w-5 h-5" />
            </span>
            <span>{t('weights.title')}</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('weights.subtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto"
          style={{
            background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
            color: 'var(--btx)',
            boxShadow: '0 6px 18px -6px var(--ac)',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{t('weights.add_weight')}</span>
        </button>
      </div>

      {/* KPI Cards */}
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
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('weights.avg_flock_weight')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--ink)' }}>
                {avgWeight}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('common.kg')} / {t('animals.heads_count')}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'var(--acs)' }}>
            <Scale className="w-5 h-5" style={{ color: 'var(--ac)' }} />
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
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('weights.heaviest')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: '#22C55E' }}>
                {heaviestAnimal ? heaviestAnimal.currentWeight : 0}
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>
                kg {heaviestAnimal?.name ? `(${heaviestAnimal.name})` : ''}
              </span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(34, 197, 94, 0.13)' }}>
            <TrendingUp className="w-5 h-5" style={{ color: '#22C55E' }} />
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
            <p className="text-xs font-medium" style={{ color: 'var(--mut)' }}>{t('weights.aid_target')}</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--ink)' }}>
                65 - 85
              </span>
              <span className="text-xs" style={{ color: 'var(--mut)' }}>{t('common.kg')} ({t('weights.ram_sardi')})</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(245, 158, 11, 0.13)' }}>
            <span style={{ color: '#F59E0B' }}>
              <SheepIcon className="w-5 h-5" />
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Table */}
      <div 
        className="rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <div className="p-4 flex flex-wrap items-center justify-between gap-3" style={{ borderBottom: '1px solid var(--line)' }}>
          <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--mut)' }}>
            {t('weights.last_weights')}
          </h3>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <label className="text-xs" style={{ color: 'var(--mut)' }}>{t('weights.filter_animal')}:</label>
            <select
              className="text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                borderRadius: '0.5rem',
                padding: '0.375rem 0.625rem',
                color: 'var(--ink)',
              }}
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
            <thead style={{ background: 'var(--s2)', borderBottom: '1px solid var(--line)', color: 'var(--mut)', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.6875rem' }}>
              <tr>
                <th className="px-4 py-3 text-start">{t('weights.table_tag')}</th>
                <th className="px-4 py-3 text-start">{t('weights.table_sex')}</th>
                <th className="px-4 py-3 text-start">{t('weights.table_last_weight')}</th>
                <th className="px-4 py-3 text-start">{t('weights.table_evaluation')}</th>
                <th className="px-4 py-3 text-end">{t('weights.table_quick_action')}</th>
              </tr>
            </thead>
            <tbody style={{ borderBottom: '1px solid var(--line)' }}>
              {filteredAnimals.map((animal) => {
                const isHeavy = (animal.currentWeight || 0) >= 70;
                return (
                  <tr key={animal.id} className="hover:bg-[var(--s2)] transition-colors" style={{ borderBottom: '1px solid var(--line)' }}>
                    <td className="px-4 py-3 font-semibold flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                        style={{ background: 'var(--acs)', color: 'var(--ac)' }}
                      >
                        {animal.sex}
                      </div>
                      <div>
                        <span className="font-mono">{animal.tagNumber}</span>
                        {animal.name && <span className="ms-2 text-[11px]" style={{ color: 'var(--mut)' }}>({animal.name})</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>
                      {animal.sex === 'M' ? 'Bélier / Mâle' : 'Brebis / Femelle'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold tabular-nums text-sm" style={{ color: 'var(--ink)' }}>
                        {animal.currentWeight || 0} kg
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{
                          background: isHeavy ? 'rgba(34, 197, 94, 0.13)' : 'var(--s2)',
                          color: isHeavy ? '#22C55E' : 'var(--mut)',
                        }}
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
                        className="font-semibold cursor-pointer text-xs"
                        style={{ color: 'var(--ac)' }}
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
                  <Scale className="w-4 h-4" />
                </span>
                <span>Enregistrer une pesée</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordWeight} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>Poids enregistré avec succès !</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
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
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    Nouveau poids (kg) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all font-bold tabular-nums text-sm"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.5rem',
                      padding: '0.5rem 0.75rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    Date de la pesée
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.5rem',
                      padding: '0.5rem 0.75rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  Observations (alimentation, état de santé...)
                </label>
                <textarea
                  rows={2}
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.5rem',
                    padding: '0.375rem 0.75rem',
                    color: 'var(--ink)',
                  }}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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
