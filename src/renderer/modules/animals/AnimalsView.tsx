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
    <div className="space-y-6 animate-in">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            {t('nav.all_animals')}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('animals.subtitle')} ({filteredAnimals.length} {t('animals.heads_count')})
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse self-start sm:self-auto">
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              color: 'var(--ink)',
            }}
            title={t('animals.print_pdf_title')}
          >
            <Printer className="w-4 h-4" style={{ color: 'var(--ac)' }} />
            <span>{t('animals.print_pdf')}</span>
          </button>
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
            <span>{t('dashboard.register_animal')}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div 
        className="p-4 flex flex-wrap items-center justify-between gap-3 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          borderRadius: '1.125rem',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <div className="flex items-center space-x-2 rtl:space-x-reverse flex-1 min-w-[240px] rounded-xl px-3 py-2" style={{ background: 'var(--s2)' }}>
          <Search className="w-4 h-4" style={{ color: 'var(--ac)' }} />
          <input
            type="text"
            className="flex-1 bg-transparent text-xs focus:outline-none"
            style={{ color: 'var(--ink)' }}
            placeholder={t('animals.search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="transition-colors" style={{ color: 'var(--mut)' }}>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter by Sex */}
        <div className="flex items-center space-x-1 rtl:space-x-reverse rounded-xl px-3 py-2" style={{ border: '1px solid var(--line)' }}>
          <Filter className="w-3.5 h-3.5 me-1" style={{ color: 'var(--ac)' }} />
          {['all', 'M', 'F'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSex(s)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer"
              style={{
                background: filterSex === s ? 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))' : 'transparent',
                color: filterSex === s ? 'var(--btx)' : 'var(--mut)',
              }}
            >
              {s === 'all' ? t('animals.all') : s === 'M' ? t('animals.rams') : t('animals.ewes')}
            </button>
          ))}
        </div>
      </div>

      {/* Animals Table */}
      <div 
        className="rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead style={{ background: 'var(--acs)', borderBottom: '1px solid var(--line)' }}>
              <tr>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_tag')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_name')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_sex')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_breed')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_weight')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_birth_date')}</th>
                <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_status')}</th>
                <th className="px-4 py-3 text-end font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('animals.table_actions')}</th>
              </tr>
            </thead>
            <tbody style={{ borderBottom: '1px solid var(--line)' }}>
              {filteredAnimals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center" style={{ color: 'var(--mut)' }}>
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
                    className="transition-all cursor-pointer group"
                    style={{ borderBottom: '1px solid var(--line)' }}
                  >
                    <td className="px-4 py-3 font-semibold flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
                      <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-md" style={{
                        background: animal.sex === 'M' ? 'linear-gradient(135deg, var(--pm), var(--ac))' : 'linear-gradient(135deg, var(--pf), var(--clay))',
                        color: '#fff'
                      }}>
                        {animal.sex}
                      </div>
                      <span className="font-mono tracking-tight transition-colors group-hover" style={{ color: 'var(--ac)' }}>
                        {animal.tagNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--ink)' }}>
                      {animal.name || animal.visualId || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold"
                        style={{
                          background: animal.sex === 'M' ? 'rgba(58, 111, 208, 0.18)' : 'rgba(194, 72, 122, 0.2)',
                          color: animal.sex === 'M' ? 'var(--pm)' : 'var(--pf)',
                        }}
                      >
                        {animal.sex === 'M' ? t('animals.ram') : t('animals.ewe')}
                      </span>
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>{animal.breed}</td>
                    <td className="px-4 py-3 font-medium tabular-nums" style={{ color: 'var(--ink)' }}>
                      <div className="flex items-center space-x-1 rtl:space-x-reverse">
                        <Scale className="w-3.5 h-3.5" style={{ color: 'var(--ac)' }} />
                        <span>{animal.currentWeight || 0} {t('common.kg')}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums" style={{ color: 'var(--mut)' }}>
                      {animal.birthDate || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold" style={{ background: 'var(--acs)', color: 'var(--ac)' }}>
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
                          className="p-1 rounded-md transition-colors"
                          style={{ color: 'var(--mut)' }}
                          title={t('animals.view_details')}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAnimal(animal.id);
                          }}
                          className="p-1 rounded-md transition-colors"
                          style={{ color: 'var(--mut)' }}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}>
          <div 
            className="w-full max-w-lg overflow-hidden transition-all duration-200"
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
                  <SheepIcon className="w-4 h-4" />
                </span>
                <span>{t('dashboard.register_animal')}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAnimal} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('animals.created_success')}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('animals.tag_label')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t('animals.tag_placeholder')}
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.tagNumber}
                    onChange={(e) => setFormData({ ...formData, tagNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('animals.name_label')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('animals.name_placeholder')}
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('animals.sex_label')}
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
                    value={formData.sex}
                    onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
                  >
                    <option value="F">{t('animals.female_ewe')}</option>
                    <option value="M">{t('animals.male_ram')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('animals.breed_label')}
                  </label>
                  <input
                    type="text"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('animals.birth_date_label')}
                  </label>
                  <input
                    type="date"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('animals.initial_weight')}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all tabular-nums"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.currentWeight}
                    onChange={(e) =>
                      setFormData({ ...formData, currentWeight: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('animals.acquisition_label')}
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
                      <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                        {t('animals.purchase_price')}
                      </label>
                      <input
                        type="number"
                        step="1"
                        className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all tabular-nums"
                        style={{
                          background: 'var(--s1)',
                          border: '1px solid var(--line)',
                          borderRadius: '0.75rem',
                          padding: '0.5625rem 0.8125rem',
                          color: 'var(--ink)',
                        }}
                        value={formData.purchasePrice}
                        onChange={(e) =>
                          setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                        {t('animals.purchase_date')}
                      </label>
                      <input
                        type="date"
                        className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                        style={{
                          background: 'var(--s1)',
                          border: '1px solid var(--line)',
                          borderRadius: '0.75rem',
                          padding: '0.5625rem 0.8125rem',
                          color: 'var(--ink)',
                        }}
                        value={formData.purchaseDate}
                        onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                        {t('animals.souk_name')}
                      </label>
                      <input
                        type="text"
                        placeholder={t('animals.souk_placeholder')}
                        className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                        style={{
                          background: 'var(--s1)',
                          border: '1px solid var(--line)',
                          borderRadius: '0.75rem',
                          padding: '0.5625rem 0.8125rem',
                          color: 'var(--ink)',
                        }}
                        value={formData.soukName}
                        onChange={(e) => setFormData({ ...formData, soukName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                        {t('animals.seller_name')}
                      </label>
                      <input
                        type="text"
                        placeholder={t('animals.seller_placeholder')}
                        className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                        style={{
                          background: 'var(--s1)',
                          border: '1px solid var(--line)',
                          borderRadius: '0.75rem',
                          padding: '0.5625rem 0.8125rem',
                          color: 'var(--ink)',
                        }}
                        value={formData.sellerName}
                        onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('animals.notes_origin')}
                </label>
                <textarea
                  rows={2}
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