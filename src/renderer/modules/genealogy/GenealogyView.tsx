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

export const GenealogyView: React.FC = () => {
  const { t } = useTranslation();
  const [animals, setAnimals] = useState<any[]>([]);
  const [selectedAnimalId, setSelectedAnimalId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnimals();
  }, []);

  const loadAnimals = async () => {
    try {
      if (window.api) {
        const res = await window.api.getAnimals();
        if (res.success && res.data) {
          setAnimals(res.data);
          if (res.data.length > 0) {
            setSelectedAnimalId(res.data[0].id);
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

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
            <span>Arbre Généalogique & Pureté Sardi</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Traçabilité des lignées, ascendance sur 3 générations et préservation du standard de race
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3.5 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Printer className="w-4 h-4 text-primary" />
          <span>Imprimer le certificat d'origine</span>
        </button>
      </div>

      {/* Animal Selector Selector Bar */}
      <div className="bg-card border border-border rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <label className="text-xs font-semibold text-foreground">
            Sélectionner le spécimen à inspecter :
          </label>
          <select
            className="bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs font-bold text-foreground focus:outline-hidden"
            value={selectedAnimalId || ''}
            onChange={(e) => setSelectedAnimalId(parseInt(e.target.value) || null)}
          >
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.tagNumber} {a.name ? `("${a.name}")` : ''} - {a.sex === 'M' ? 'Bélier' : 'Brebis'} ({a.currentWeight}kg)
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-1.5 rtl:space-x-reverse bg-success/10 text-success px-3 py-1 rounded-full text-xs font-bold">
          <Award className="w-3.5 h-3.5" />
          <span>Race Pure Sardi (Chaouia)</span>
        </div>
      </div>

      {selectedAnimal && (
        <div className="space-y-6">
          {/* Visual Pedigree Tree */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-xs overflow-x-auto">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-6">
              Arbre d'Ascendance (3 Générations)
            </h3>

            <div className="flex flex-col lg:flex-row items-center justify-center gap-6 min-w-[700px]">
              {/* LEVEL 1: SELECTED ANIMAL */}
              <div className="w-64 bg-primary/10 border-2 border-primary rounded-xl p-4 text-center shadow-md relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Sujet sélectionné
                </span>
                <div className="w-12 h-12 mx-auto rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg mb-2">
                  {selectedAnimal.sex}
                </div>
                <h4 className="font-mono font-bold text-sm text-foreground">{selectedAnimal.tagNumber}</h4>
                <p className="text-xs text-primary font-semibold">{selectedAnimal.name || 'Race Sardi'}</p>
                <div className="mt-2 pt-2 border-t border-primary/20 text-[11px] text-muted-foreground flex justify-between">
                  <span>Poids: {selectedAnimal.currentWeight}kg</span>
                  <span>Né: {selectedAnimal.birthDate || 'Ferme'}</span>
                </div>
              </div>

              <ChevronRight className="w-6 h-6 text-muted-foreground rtl:rotate-180 hidden lg:block" />

              {/* LEVEL 2: PARENTS */}
              <div className="flex flex-col gap-6">
                {/* Father */}
                <div className="w-60 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-xl p-3 shadow-xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-blue-800 dark:text-blue-300 mb-1">
                    <span>PÈRE (Bélier Fahl)</span>
                    <span className="text-[10px] bg-blue-100 dark:bg-blue-900/50 px-1.5 py-0.5 rounded">G1</span>
                  </div>
                  {father ? (
                    <div>
                      <p className="font-mono font-bold text-xs text-foreground">{father.tagNumber}</p>
                      <p className="text-[11px] text-muted-foreground">{father.name || 'Bélier Sardi'}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">Non répertorié ou reproducteur externe</p>
                  )}
                </div>

                {/* Mother */}
                <div className="w-60 bg-pink-50/50 dark:bg-pink-950/20 border border-pink-200 dark:border-pink-900 rounded-xl p-3 shadow-xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-pink-800 dark:text-pink-300 mb-1">
                    <span>MÈRE (Brebis)</span>
                    <span className="text-[10px] bg-pink-100 dark:bg-pink-900/50 px-1.5 py-0.5 rounded">G1</span>
                  </div>
                  {mother ? (
                    <div>
                      <p className="font-mono font-bold text-xs text-foreground">{mother.tagNumber}</p>
                      <p className="text-[11px] text-muted-foreground">{mother.name || 'Brebis Sardi'}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">Non répertoriée ou brebis fondatrice</p>
                  )}
                </div>
              </div>

              <ChevronRight className="w-6 h-6 text-muted-foreground rtl:rotate-180 hidden lg:block" />

              {/* LEVEL 3: GRAND-PARENTS */}
              <div className="flex flex-col gap-3">
                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">Grand-Père Paternel</span>
                  <p className="font-mono text-foreground font-medium">
                    {paternalGrandfather ? paternalGrandfather.tagNumber : 'Lignée Sardi Chaouia'}
                  </p>
                </div>

                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">Grand-Mère Paternelle</span>
                  <p className="font-mono text-foreground font-medium">
                    {paternalGrandmother ? paternalGrandmother.tagNumber : 'Lignée Sardi Chaouia'}
                  </p>
                </div>

                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">Grand-Père Maternel</span>
                  <p className="font-mono text-foreground font-medium">
                    {maternalGrandfather ? maternalGrandfather.tagNumber : 'Lignée Sardi Chaouia'}
                  </p>
                </div>

                <div className="w-56 bg-accent/40 border border-border rounded-lg p-2 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold block uppercase">Grand-Mère Maternelle</span>
                  <p className="font-mono text-foreground font-medium">
                    {maternalGrandmother ? maternalGrandmother.tagNumber : 'Lignée Sardi Chaouia'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Standard Sardi Breed Check Card */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center space-x-2 rtl:space-x-reverse">
              <ShieldCheck className="w-4 h-4 text-success" />
              <span>Conformité au Standard Officiel de la Race Sardi</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="font-bold text-foreground block mb-1">Tête & Lunettes noires</span>
                <p className="text-muted-foreground text-[11px]">
                  Tête blanche avec présence obligatoire des lunettes noires caractéristiques autour des yeux et de la pointe du museau.
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="font-bold text-foreground block mb-1">Cornes & Encolure</span>
                <p className="text-muted-foreground text-[11px]">
                  Cornes fortes, spiralées et bien ouvertes vers l'extérieur pour le bélier. Absence de cornes chez la brebis.
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="font-bold text-foreground block mb-1">Toison & Corpulence</span>
                <p className="text-muted-foreground text-[11px]">
                  Toison blanche à mèche carrée, dos droit et large, excellentes aptitudes bouchères et rusticité éprouvée.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
