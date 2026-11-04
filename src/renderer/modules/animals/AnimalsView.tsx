import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Search,
  Filter,
  X,
  Check,
  Scale,
  Eye,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';
import { AnimalDetailModal } from '../../components/animals/AnimalDetailModal';

interface AnimalsViewProps {
  onWeightModal?: (animalId: number) => void;
}

export const AnimalsView: React.FC<AnimalsViewProps> = () => {
  const { t } = useTranslation();
  const [animalsList, setAnimalsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSex, setFilterSex] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<any | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    tagNumber: '',
    visualId: '',
    name: '',
    sex: 'F',
    breed: 'Sardi',
    birthDate: new Date().toISOString().slice(0, 10),
    acquisitionType: 'born_on_farm',
    currentWeight: 45,
    notes: '',
  });

  useEffect(() => {
    loadAnimals();
  }, []);

  const loadAnimals = async () => {
    try {
      if (window.api) {
        const res = await window.api.getAnimals();
        if (res.success) {
          setAnimalsList(res.data);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tagNumber) return;

    try {
      if (window.api) {
        const res = await window.api.createAnimal(formData);
        if (res.success) {
          setIsModalOpen(false);
          setFormData({
            tagNumber: '',
            visualId: '',
            name: '',
            sex: 'F',
            breed: 'Sardi',
            birthDate: new Date().toISOString().slice(0, 10),
            acquisitionType: 'born_on_farm',
            currentWeight: 45,
            notes: '',
          });
          loadAnimals();
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredAnimals = animalsList.filter((a) => {
    const matchSearch =
      a.tagNumber?.toLowerCase().includes(search.toLowerCase()) ||
      a.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.visualId?.toLowerCase().includes(search.toLowerCase());
    const matchSex = filterSex === 'all' || a.sex === filterSex;
    return matchSearch && matchSex;
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {t('nav.all_animals')}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Registre officiel et traçabilité du cheptel ovin ({filteredAnimals.length} têtes)
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t('dashboard.register_animal')}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-card border border-border rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center space-x-2 rtl:space-x-reverse flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            className="flex-1 bg-transparent text-xs focus:outline-hidden placeholder:text-muted-foreground"
            placeholder="Rechercher par boucle, nom, repère..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter by Sex */}
        <div className="flex items-center space-x-1 rtl:space-x-reverse border-s border-border ps-3">
          <Filter className="w-3.5 h-3.5 text-muted-foreground me-1" />
          {['all', 'M', 'F'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSex(s)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                filterSex === s
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent'
              }`}
            >
              {s === 'all' ? 'Tous' : s === 'M' ? 'Béliers (M)' : 'Brebis (F)'}
            </button>
          ))}
        </div>
      </div>

      {/* Animals Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 text-start">Boucle officielle</th>
                <th className="px-4 py-3 text-start">Nom / Repère</th>
                <th className="px-4 py-3 text-start">Sexe</th>
                <th className="px-4 py-3 text-start">Race</th>
                <th className="px-4 py-3 text-start">Poids actuel</th>
                <th className="px-4 py-3 text-start">Date naissance</th>
                <th className="px-4 py-3 text-start">Statut</th>
                <th className="px-4 py-3 text-end">Fiche & QR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAnimals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    <SheepIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-medium">Aucun animal enregistré</p>
                    <p className="text-[11px] mt-1">
                      Cliquez sur "Enregistrer un animal" pour ajouter votre premier ovin Sardi.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAnimals.map((animal) => (
                  <tr
                    key={animal.id}
                    onClick={() => setSelectedAnimal(animal)}
                    className="hover:bg-accent/40 transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-3 font-semibold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        {animal.sex}
                      </div>
                      <span className="font-mono tracking-tight group-hover:text-primary transition-colors">
                        {animal.tagNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground font-medium">
                      {animal.name || animal.visualId || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          animal.sex === 'M'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                            : 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300'
                        }`}
                      >
                        {animal.sex === 'M' ? 'Bélier' : 'Brebis'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{animal.breed}</td>
                    <td className="px-4 py-3 font-medium tabular-nums text-foreground">
                      <div className="flex items-center space-x-1 rtl:space-x-reverse">
                        <Scale className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>{animal.currentWeight || 0} kg</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">
                      {animal.birthDate || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-success/15 text-success">
                        Actif
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAnimal(animal);
                        }}
                        className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-accent transition-colors"
                        title="Voir la fiche détaillée & QR Code"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Animal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <SheepIcon className="w-4 h-4 text-primary" />
                <span>{t('dashboard.register_animal')}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAnimal} className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Numéro de boucle *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 2026-SARDI-001"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.tagNumber}
                    onChange={(e) => setFormData({ ...formData, tagNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Nom / Repère visuel
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Al-Haddad"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Sexe
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.sex}
                    onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
                  >
                    <option value="F">Femelle (Brebis)</option>
                    <option value="M">Mâle (Bélier / Agneau)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Race
                  </label>
                  <input
                    type="text"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Date de naissance
                  </label>
                  <input
                    type="date"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Poids initial (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                    value={formData.currentWeight}
                    onChange={(e) =>
                      setFormData({ ...formData, currentWeight: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Remarques / Origine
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
                  <span>{t('common.save')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Animal Detail Passport Modal */}
      {selectedAnimal && (
        <AnimalDetailModal
          animal={selectedAnimal}
          animals={animalsList}
          onClose={() => setSelectedAnimal(null)}
        />
      )}
    </div>
  );
};
