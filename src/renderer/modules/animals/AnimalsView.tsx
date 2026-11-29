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
  Trash2,
  Printer,
  ShoppingBag,
  Clock,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';
import { AnimalDetailModal } from '../../components/animals/AnimalDetailModal';
import { useAnimalsStore, Animal } from '../../store/useAnimalsStore';
import { calculateSheepAge } from '../../utils/age';

interface AnimalsViewProps {
  onWeightModal?: (animalId: string) => void;
}

export const AnimalsView: React.FC<AnimalsViewProps> = () => {
  const { t } = useTranslation();
  const { animals, fetchAnimals, addAnimal, removeAnimal } = useAnimalsStore();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSex, setFilterSex] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    tagNumber: '',
    visualId: '',
    name: '',
    sex: 'F',
    breed: 'Sardi',
    birthDate: new Date().toISOString().slice(0, 10),
    acquisitionType: 'born_on_farm',
    purchasePrice: 0,
    purchaseDate: '',
    soukName: '',
    sellerName: '',
    currentWeight: 45,
    notes: '',
  });

  useEffect(() => {
    loadAnimals();
  }, []);

  const loadAnimals = async () => {
    setLoading(true);
    await fetchAnimals();
    setLoading(false);
  };

  const handleCreateAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!formData.tagNumber) {
      setFormError(t('animals.tag_number_required'));
      return;
    }

    setFormLoading(true);
    console.log('Tentative de création d\'animal:', formData);

    try {
      const success = await addAnimal({
        tagNumber: formData.tagNumber,
        visualId: formData.visualId || undefined,
        name: formData.name || undefined,
        sex: formData.sex as 'M' | 'F',
        birthDate: formData.birthDate || undefined,
        breed: formData.breed,
        acquisitionType: formData.acquisitionType,
        purchasePrice: formData.purchasePrice || undefined,
        purchaseDate: formData.purchaseDate || undefined,
        soukName: formData.soukName || undefined,
        sellerName: formData.sellerName || undefined,
        status: 'active',
        currentWeight: formData.currentWeight || undefined,
        notes: formData.notes || undefined,
      });
      
      console.log('Résultat de addAnimal:', success);
      
      if (success) {
        setFormSuccess(true);
        setTimeout(() => {
          setIsModalOpen(false);
          setFormSuccess(false);
          setFormData({
            tagNumber: '',
            visualId: '',
            name: '',
            sex: 'F',
            breed: 'Sardi',
            birthDate: new Date().toISOString().slice(0, 10),
            acquisitionType: 'born_on_farm',
            purchasePrice: 0,
            purchaseDate: '',
            soukName: '',
            sellerName: '',
            currentWeight: 45,
            notes: '',
          });
          loadAnimals();
        }, 1500);
      } else {
        setFormError(t('animals.create_error'));
      }
    } catch (e: any) {
      console.error('Erreur lors de la création:', e);
      setFormError(e.message || t('animals.unknown_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteAnimal = async (id: string) => {
    if (window.confirm(t('animals.delete_confirm'))) {
      try {
        await removeAnimal(id);
        loadAnimals();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const filteredAnimals = animals.filter((a) => {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slideUp">
        <div>
          <h2 className="text-2xl font-bold tracking-tight gradient-text">
            {t('nav.all_animals')}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('animals.subtitle')} ({filteredAnimals.length} {t('animals.heads_count')})
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse self-start sm:self-auto">
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3.5 py-2.5 rounded-xl text-xs font-semibold text-foreground transition-all cursor-pointer"
            title={t('animals.print_pdf_title')}
          >
            <Printer className="w-4 h-4 text-primary" />
            <span>{t('animals.print_pdf')}</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600 px-4 py-2.5 rounded-xl text-xs font-medium transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('dashboard.register_animal')}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-card border border-border/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-md card-hover animate-slideIn" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center space-x-2 rtl:space-x-reverse flex-1 min-w-[240px] bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-indigo-500" />
          <input
            type="text"
            className="flex-1 bg-transparent text-xs focus:outline-hidden placeholder:text-muted-foreground"
            placeholder={t('animals.search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter by Sex */}
        <div className="flex items-center space-x-1 rtl:space-x-reverse border border-border/50 rounded-xl px-3 py-2">
          <Filter className="w-3.5 h-3.5 text-indigo-500 me-1" />
          {['all', 'M', 'F'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSex(s)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                filterSex === s
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
                  : 'text-muted-foreground hover:bg-accent/50'
              }`}
            >
              {s === 'all' ? t('animals.all') : s === 'M' ? t('animals.rams') : t('animals.ewes')}
            </button>
          ))}
        </div>
      </div>

      {/* Animals Table */}
      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-md animate-slideIn" style={{ animationDelay: '200ms' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-b border-border/50 text-muted-foreground font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 text-start">{t('animals.table_tag')}</th>
                <th className="px-4 py-3 text-start">{t('animals.table_name')}</th>
                <th className="px-4 py-3 text-start">{t('animals.table_sex')}</th>
                <th className="px-4 py-3 text-start">{t('animals.table_breed')}</th>
                <th className="px-4 py-3 text-start">{t('animals.table_weight')}</th>
                <th className="px-4 py-3 text-start">{t('animals.table_birth_date')}</th>
                <th className="px-4 py-3 text-start">{t('animals.table_status')}</th>
                <th className="px-4 py-3 text-end">{t('animals.table_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredAnimals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    <SheepIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-medium">{t('animals.no_animals')}</p>
                    <p className="text-[11px] mt-1">
                      {t('animals.no_animals_hint')}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAnimals.map((animal, idx) => (
                  <tr
                    key={animal.id}
                    onClick={() => setSelectedAnimal(animal)}
                    className="hover:bg-indigo-500/5 transition-all cursor-pointer group animate-slideIn"
                    style={{ animationDelay: `${300 + idx * 50}ms` }}
                  >
                    <td className="px-4 py-3 font-semibold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-xs shadow-md">
                        {animal.sex}
                      </div>
                      <span className="font-mono tracking-tight group-hover:text-indigo-500 transition-colors">
                        {animal.tagNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground font-medium">
                      {animal.name || animal.visualId || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                          animal.sex === 'M'
                            ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                            : 'bg-pink-500/10 text-pink-500 border border-pink-500/20'
                        }`}
                      >
                        {animal.sex === 'M' ? t('animals.ram') : t('animals.ewe')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{animal.breed}</td>
                    <td className="px-4 py-3 font-medium tabular-nums text-foreground">
                      <div className="flex items-center space-x-1 rtl:space-x-reverse">
                        <Scale className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{animal.currentWeight || 0} {t('common.kg')}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">
                      {animal.birthDate || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        {t('animals.active')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="flex items-center justify-end space-x-1 rtl:space-x-reverse">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAnimal(animal);
                          }}
                          className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-accent transition-colors"
                          title={t('animals.view_details')}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAnimal(animal.id);
                          }}
                          className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-accent transition-colors"
                          title={t('common.delete')}
                        >
                          <Trash2 className="w-4 h-4" />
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
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">{t('animals.created_success')}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('animals.tag_label')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t('animals.tag_placeholder')}
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.tagNumber}
                    onChange={(e) => setFormData({ ...formData, tagNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('animals.name_label')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('animals.name_placeholder')}
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('animals.sex_label')}
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.sex}
                    onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
                  >
                    <option value="F">{t('animals.female_ewe')}</option>
                    <option value="M">{t('animals.male_ram')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('animals.breed_label')}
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
                    {t('animals.birth_date_label')}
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
                    {t('animals.initial_weight')}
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
                  {t('animals.acquisition_label')}
                </label>
                <select
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.acquisitionType}
                  onChange={(e) => setFormData({ ...formData, acquisitionType: e.target.value })}
                >
                  <option value="born_on_farm">{t('animals.born_on_farm_option')}</option>
                  <option value="purchased">{t('animals.purchased_souk')}</option>
                  <option value="gift">{t('animals.gift')}</option>
                </select>
              </div>

              {formData.acquisitionType === 'purchased' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                        {t('animals.purchase_price')}
                      </label>
                      <input
                        type="number"
                        step="1"
                        className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                        value={formData.purchasePrice}
                        onChange={(e) =>
                          setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                        {t('animals.purchase_date')}
                      </label>
                      <input
                        type="date"
                        className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                        value={formData.purchaseDate}
                        onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                        {t('animals.souk_name')}
                      </label>
                      <input
                        type="text"
                        placeholder={t('animals.souk_placeholder')}
                        className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                        value={formData.soukName}
                        onChange={(e) => setFormData({ ...formData, soukName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                        {t('animals.seller_name')}
                      </label>
                      <input
                        type="text"
                        placeholder={t('animals.seller_placeholder')}
                        className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                        value={formData.sellerName}
                        onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('animals.notes_origin')}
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
                      <span>{t('common.saving')}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t('common.save')}</span>
                    </>
                  )}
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
          animals={animals}
          onClose={() => setSelectedAnimal(null)}
        />
      )}
    </div>
  );
};