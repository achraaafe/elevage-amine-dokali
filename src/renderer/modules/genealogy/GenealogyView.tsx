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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <GitFork className="w-5 h-5 text-primary" />
            <span>{t('genealogy.title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('genealogy.subtitle')}
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3.5 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Printer className="w-4 h-4 text-primary" />
          <span>{t('genealogy.print_certificate')}</span>
        </button>
      </div>

      {/* Animal Selector Selector Bar */}
      <div className="bg-card border border-border rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <label className="text-xs font-semibold text-foreground">
            {t('genealogy.select_specimen')}
          </label>
          <AnimalSelect
            value={selectedAnimalId}
            onChange={setSelectedAnimalId}
            placeholder={t('genealogy.select_placeholder')}
          />
        </div>

        <div className="flex items-center space-x-1.5 rtl:space-x-reverse bg-success/10 text-success px-3 py-1 rounded-full text-xs font-bold">
          <Award className="w-3.5 h-3.5" />
          <span>{t('genealogy.pure_sardi_chaouia')}</span>
        </div>
      </div>

      {selectedAnimal && (
        <div className="space-y-6">
          {/* Visual Pedigree Tree */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-xs overflow-x-auto">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-6">
              {t('genealogy.ancestry_title')}
            </h3>

            <div className="flex flex-col lg:flex-row items-center justify-center gap-6 min-w-[700px]">
              {/* LEVEL 1: SELECTED ANIMAL */}
              <div className="w-64 bg-primary/10 border-2 border-primary rounded-xl p-4 text-center shadow-md relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {t('genealogy.selected_subject')}
                </span>
                <div className="w-12 h-12 mx-auto rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg mb-2">
                  {selectedAnimal.sex}
                </div>
                <h4 className="font-mono font-bold text-sm text-foreground">{selectedAnimal.tagNumber}</h4>
                <p className="text-xs text-primary font-semibold">{selectedAnimal.name || t('genealogy.breed_sardi')}</p>
                <div className="mt-2 pt-2 border-t border-primary/20 text-[11px] text-muted-foreground flex justify-between">
                  <span>{t('genealogy.weight_label')} {selectedAnimal.currentWeight}{t('common.kg')}</span>
                  <span>{t('genealogy.born_label')} {selectedAnimal.birthDate || t('genealogy.farm_label')}</span>
                </div>
              </div>

              <ChevronRight className="w-6 h-6 text-muted-foreground rtl:rotate-180 hidden lg:block" />

              {/* LEVEL 2: PARENTS */}
              <div className="flex flex-col gap-6">
                {/* Father */}
                <div className="w-60 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-xl p-3 shadow-xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-blue-800 dark:text-blue-300 mb-1">
                    <span>{t('genealogy.father_title')}</span>
                    <span className="text-[10px] bg-blue-100 dark:bg-blue-900/50 px-1.5 py-0.5 rounded">G1</span>
                  </div>
                  {father ? (
                    <div>
                      <p className="font-mono font-bold text-xs text-foreground">{father.tagNumber}</p>
                      <p className="text-[11px] text-muted-foreground">{father.name || t('genealogy.father_breed')}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">{t('genealogy.father_unknown')}</p>
                  )}
                </div>

                {/* Mother */}
                <div className="w-60 bg-pink-50/50 dark:bg-pink-950/20 border border-pink-200 dark:border-pink-900 rounded-xl p-3 shadow-xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-pink-800 dark:text-pink-300 mb-1">
                    <span>{t('genealogy.mother_title')}</span>
                    <span className="text-[10px] bg-pink-100 dark:bg-pink-900/50 px-1.5 py-0.5 rounded">G1</span>
                  </div>
                  {mother ? (
                    <div>
                      <p className="font-mono font-bold text-xs text-foreground">{mother.tagNumber}</p>
                      <p className="text-[11px] text-muted-foreground">{mother.name || t('genealogy.mother_breed')}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">{t('genealogy.mother_unknown')}</p>
                  )}
                </div>
              </div>

              <ChevronRight className="w-6 h-6 text-muted-foreground rtl:rotate-180 hidden lg:block" />

              {/* LEVEL 3: GRAND-PARENTS */}
              <div className="flex flex-col gap-3">
                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">{t('genealogy.paternal_grandfather')}</span>
                  <p className="font-mono text-foreground font-medium">
                    {paternalGrandfather ? paternalGrandfather.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>

                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">{t('genealogy.paternal_grandmother')}</span>
                  <p className="font-mono text-foreground font-medium">
                    {paternalGrandmother ? paternalGrandmother.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>

                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">{t('genealogy.maternal_grandfather')}</span>
                  <p className="font-mono text-foreground font-medium">
                    {maternalGrandfather ? maternalGrandfather.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>

                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">{t('genealogy.maternal_grandmother')}</span>
                  <p className="font-mono text-foreground font-medium">
                    {maternalGrandmother ? maternalGrandmother.tagNumber : t('genealogy.sardi_lineage')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Standard Sardi Breed Check Card */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center space-x-2 rtl:space-x-reverse">
              <ShieldCheck className="w-4 h-4 text-success" />
              <span>{t('genealogy.breed_standard_title')}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="font-bold text-foreground block mb-1">{t('genealogy.head_glasses_title')}</span>
                <p className="text-muted-foreground text-[11px]">
                  {t('genealogy.head_glasses_desc')}
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="font-bold text-foreground block mb-1">{t('genealogy.horns_neck_title')}</span>
                <p className="text-muted-foreground text-[11px]">
                  {t('genealogy.horns_neck_desc')}
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="font-bold text-foreground block mb-1">{t('genealogy.fleece_body_title')}</span>
                <p className="text-muted-foreground text-[11px]">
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