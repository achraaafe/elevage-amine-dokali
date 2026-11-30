import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GitFork,
  ShieldCheck,
  Search,
  Printer,
  ChevronRight,
  ArrowRight,
  Award,
  Calendar,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';
import { AnimalSelect } from '../../components/AnimalSelect';
import { useAnimalsStore } from '../../store/useAnimalsStore';

export const GenealogyView: React.FC = () => {
  const { t } = useTranslation();
  const { animals, fetchAnimals } = useAnimalsStore();
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnimals();
    setLoading(false);
  }, []);

  const selectedAnimal = animals.find((a) => a.id === selectedAnimalId);
  const father = selectedAnimal?.fatherId ? animals.find((a) => a.id === selectedAnimal.fatherId) : null;
  const mother = selectedAnimal?.motherId ? animals.find((a) => a.id === selectedAnimal.motherId) : null;

  // Grand-parents
  const paternalGrandfather = father?.fatherId ? animals.find((a) => a.id === father.fatherId) : null;
  const paternalGrandmother = father?.motherId ? animals.find((a) => a.id === father.motherId) : null;
  const maternalGrandfather = mother?.fatherId ? animals.find((a) => a.id === mother.fatherId) : null;
  const maternalGrandmother = mother?.motherId ? animals.find((a) => a.id === mother.motherId) : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
            <span style={{ color: 'var(--ac)' }}>
              <GitFork className="w-5 h-5" />
            </span>
            <span>{t('genealogy.title')}</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('genealogy.subtitle')}
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          style={{
            background: 'var(--s2)',
            border: '1px solid var(--line)',
            color: 'var(--ink)',
          }}
        >
          <Printer className="w-4 h-4" style={{ color: 'var(--ac)' }} />
          <span>{t('genealogy.print_certificate')}</span>
        </button>
      </div>

      {/* Animal Selector Selector Bar */}
      <div 
        className="rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <label className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
            {t('genealogy.select_specimen')}
          </label>
          <AnimalSelect
            value={selectedAnimalId}
            onChange={setSelectedAnimalId}
            placeholder={t('genealogy.select_placeholder')}
          />
        </div>

        <div className="flex items-center space-x-1.5 rtl:space-x-reverse px-3 py-1 rounded-full text-xs font-bold" style={{ background: 'rgba(34, 197, 94, 0.13)', color: '#22C55E' }}>
          <Award className="w-3.5 h-3.5" />
          <span>{t('genealogy.pure_sardi_chaouia')}</span>
        </div>
      </div>

      {selectedAnimal && (
        <div className="space-y-6">
          {/* Visual Pedigree Tree */}
          <div 
            className="rounded-xl p-6 overflow-x-auto transition-all duration-200 hover:-translate-y-1"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              boxShadow: 'var(--sh)',
              backdropFilter: 'blur(10px) saturate(150%)',
            }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider mb-6" style={{ color: 'var(--mut)' }}>
              {t('genealogy.ancestry_title')}
            </h3>

            <div className="flex flex-col lg:flex-row items-center justify-center gap-6 min-w-[700px]">
              {/* LEVEL 1: SELECTED ANIMAL */}
              <div 
                className="w-64 rounded-xl p-4 text-center shadow-md relative transition-all duration-200 hover:-translate-y-1"
                style={{
                  background: 'var(--acs)',
                  border: '2px solid var(--ac)',
                }}
              >
                <span 
                  className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
                  style={{ background: 'var(--ac)', color: 'var(--btx)' }}
                >
                  {t('genealogy.selected_subject')}
                </span>
                <div 
                  className="w-12 h-12 mx-auto rounded-full flex items-center justify-center font-bold text-lg mb-2"
                  style={{ background: 'var(--ac)', color: 'var(--btx)' }}
                >
                  {selectedAnimal.sex}
                </div>
                <h4 className="font-mono font-bold text-sm" style={{ color: 'var(--ink)' }}>{selectedAnimal.tagNumber}</h4>
                <p className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>{selectedAnimal.name || t('genealogy.breed_sardi')}</p>
                <div className="mt-2 pt-2 text-[11px] flex justify-between" style={{ borderTop: '1px solid var(--line)', color: 'var(--mut)' }}>
                  <span>{t('genealogy.weight_label')} {selectedAnimal.currentWeight}{t('common.kg')}</span>
                  <span>{t('genealogy.born_label')} {selectedAnimal.birthDate || t('genealogy.farm_label')}</span>
                </div>
              </div>

              <ChevronRight className="w-6 h-6 rtl:rotate-180 hidden lg:block" style={{ color: 'var(--mut)' }} />

              {/* LEVEL 2: PARENTS */}
              <div className="flex flex-col gap-6">
                {/* Father */}
                <div 
                  className="w-60 rounded-xl p-3 shadow-xs transition-all duration-200 hover:-translate-y-1"
                  style={{
                    background: 'rgba(59, 130, 246, 0.13)',
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold mb-1" style={{ color: '#3B82F6' }}>
                    <span>{t('genealogy.father_title')}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(59, 130, 246, 0.2)' }}>G1</span>
                  </div>
                  {father ? (
                    <div>
                      <p className="font-mono font-bold text-xs" style={{ color: 'var(--ink)' }}>{father.tagNumber}</p>
                      <p className="text-[11px]" style={{ color: 'var(--mut)' }}>{father.name || t('genealogy.father_breed')}</p>
                    </div>
                  ) : (
                    <p className="text-xs italic" style={{ color: 'var(--mut)' }}>{t('genealogy.father_unknown')}</p>
                  )}
                </div>

                {/* Mother */}
                <div 
                  className="w-60 rounded-xl p-3 shadow-xs transition-all duration-200 hover:-translate-y-1"
                  style={{
                    background: 'rgba(236, 72, 153, 0.13)',
                    border: '1px solid rgba(236, 72, 153, 0.3)',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold mb-1" style={{ color: '#EC4899' }}>
                    <span>{t('genealogy.mother_title')}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(236, 72, 153, 0.2)' }}>G1</span>
                  </div>
                  {mother ? (
                    <div>
                      <p className="font-mono font-bold text-xs" style={{ color: 'var(--ink)' }}>{mother.tagNumber}</p>
                      <p className="text-[11px]" style={{ color: 'var(--mut)' }}>{mother.name || t('genealogy.mother_breed')}</p>
                    </div>
                  ) : (
                    <p className="text-xs italic" style={{ color: 'var(--mut)' }}>{t('genealogy.mother_unknown')}</p>
                  )}
                </div>
              </div>

              <ChevronRight className="w-6 h-6 rtl:rotate-180 hidden lg:block" style={{ color: 'var(--mut)' }} />

              {/* LEVEL 3: GRAND-PARENTS */}
              <div className="flex flex-col gap-3">
                <div className="w-56 rounded-lg p-2 text-xs transition-all duration-200 hover:-translate-y-1" style={{ background: 'var(--s2)', border: '1px solid var(--line)' }}>
                  <span className="text-[10px] font-bold block uppercase" style={{ color: 'var(--mut)' }}>{t('genealogy.paternal_grandfather')}</span>
                  <p className="font-mono font-medium" style={{ color: 'var(--ink)' }}>
                    {paternalGrandfather ? paternalGrandfather.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>

                <div className="w-56 rounded-lg p-2 text-xs transition-all duration-200 hover:-translate-y-1" style={{ background: 'var(--s2)', border: '1px solid var(--line)' }}>
                  <span className="text-[10px] font-bold block uppercase" style={{ color: 'var(--mut)' }}>{t('genealogy.paternal_grandmother')}</span>
                  <p className="font-mono font-medium" style={{ color: 'var(--ink)' }}>
                    {paternalGrandmother ? paternalGrandmother.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>

                <div className="w-56 rounded-lg p-2 text-xs transition-all duration-200 hover:-translate-y-1" style={{ background: 'var(--s2)', border: '1px solid var(--line)' }}>
                  <span className="text-[10px] font-bold block uppercase" style={{ color: 'var(--mut)' }}>{t('genealogy.maternal_grandfather')}</span>
                  <p className="font-mono font-medium" style={{ color: 'var(--ink)' }}>
                    {maternalGrandfather ? maternalGrandfather.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>

                <div className="w-56 rounded-lg p-2 text-xs transition-all duration-200 hover:-translate-y-1" style={{ background: 'var(--s2)', border: '1px solid var(--line)' }}>
                  <span className="text-[10px] font-bold block uppercase" style={{ color: 'var(--mut)' }}>{t('genealogy.maternal_grandmother')}</span>
                  <p className="font-mono font-medium" style={{ color: 'var(--ink)' }}>
                    {maternalGrandmother ? maternalGrandmother.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Standard Sardi Breed Check Card */}
          <div 
            className="rounded-xl p-5 transition-all duration-200 hover:-translate-y-1"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              boxShadow: 'var(--sh)',
              backdropFilter: 'blur(10px) saturate(150%)',
            }}
          >
            <h3 className="text-sm font-bold mb-3 flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
              <ShieldCheck className="w-4 h-4" style={{ color: '#22C55E' }} />
              <span>{t('genealogy.breed_standard_title')}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-lg transition-all duration-200 hover:-translate-y-1" style={{ background: 'var(--s2)' }}>
                <span className="font-bold block mb-1" style={{ color: 'var(--ink)' }}>{t('genealogy.head_glasses_title')}</span>
                <p className="text-[11px]" style={{ color: 'var(--mut)' }}>
                  {t('genealogy.head_glasses_desc')}
                </p>
              </div>

              <div className="p-3 rounded-lg transition-all duration-200 hover:-translate-y-1" style={{ background: 'var(--s2)' }}>
                <span className="font-bold block mb-1" style={{ color: 'var(--ink)' }}>{t('genealogy.horns_neck_title')}</span>
                <p className="text-[11px]" style={{ color: 'var(--mut)' }}>
                  {t('genealogy.horns_neck_desc')}
                </p>
              </div>

              <div className="p-3 rounded-lg transition-all duration-200 hover:-translate-y-1" style={{ background: 'var(--s2)' }}>
                <span className="font-bold block mb-1" style={{ color: 'var(--ink)' }}>{t('genealogy.fleece_body_title')}</span>
                <p className="text-[11px]" style={{ color: 'var(--mut)' }}>
                  {t('genealogy.fleece_body_desc')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};