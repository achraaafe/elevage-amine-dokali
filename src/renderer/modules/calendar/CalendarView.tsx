import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Calendar as CalendarIcon,
  Clock,
  Baby,
  Stethoscope,
  Wheat,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  category: 'birth' | 'health' | 'feed' | 'eid';
  description: string;
  isUrgent?: boolean;
}

export const CalendarView: React.FC = () => {
  const { t } = useTranslation();
  const [gestations, setGestations] = useState<any[]>([]);
  const [animals, setAnimals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (window.api) {
        const [gRes, aRes] = await Promise.all([
          window.api.getGestations(),
          window.api.getAnimals(),
        ]);
        if (gRes.success) setGestations(gRes.data || []);
        if (aRes.success) setAnimals(aRes.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Build upcoming dynamic events from real gestations + seasonal farm milestones
  const events: CalendarEvent[] = [
    // Dynamic events from gestations
    ...gestations
      .filter((g) => g.status === 'confirmed')
      .map((g) => {
        const ewe = animals.find((a) => a.id === g.eweId);
        const daysLeft = Math.round(
          (new Date(g.expectedDueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
        );
        return {
          id: `gest-${g.id}`,
          title: `Mise bas prévue : Brebis ${ewe?.tagNumber || `#${g.eweId}`}`,
          date: g.expectedDueDate,
          category: 'birth' as const,
          description: `Gestation de 150 jours arrivée à terme. Prévoir la bergerie d'agnelage. (${daysLeft} jours restants)`,
          isUrgent: daysLeft <= 10,
        };
      }),

    // Standard Seasonal Milestones for Moroccan Sardi Farming
    {
      id: 'eid-prep',
      title: 'Démarrage Engraissement Spécial Aïd el-Adha',
      date: '2027-02-15',
      category: 'eid' as const,
      description: 'Augmentation progressive de la ration concentrée (orge + luzerne) pour les béliers destinés au sacrifice.',
      isUrgent: false,
    },
    {
      id: 'health-vaccin',
      title: 'Campagne de Rappel Vaccin Entérotoxémie',
      date: '2026-12-01',
      category: 'health' as const,
      description: 'Vaccination collective de protection des troupeaux et agneaux de l’automne.',
      isUrgent: false,
    },
    {
      id: 'deworm-winter',
      title: 'Déparasitage Interne Avant-Hiver',
      date: '2026-11-25',
      category: 'health' as const,
      description: 'Administration antiparasitaire à base d’Ivermectine ou Albendazole pour préserver l’état corporel.',
      isUrgent: true,
    },
    {
      id: 'shear-spring',
      title: 'Tonte de Printemps & Tri de la Laine',
      date: '2027-03-20',
      category: 'feed' as const,
      description: 'Tonte hygiénique annuelle du troupeau pour aérer les animaux avant les chaleurs.',
      isUrgent: false,
    },
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <CalendarIcon className="w-5 h-5 text-primary" />
            <span>Calendrier Fassi & Événements Agricoles</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Planning chronologique des naissances attendues, campagnes vétérinaires et cycles de la ferme
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse text-xs text-muted-foreground bg-accent/40 px-3 py-1.5 rounded-lg border border-border">
          <Clock className="w-4 h-4 text-primary" />
          <span>Saison d'agnelage & hivernage 2026 / 2027</span>
        </div>
      </div>

      {/* Timeline List of Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Timeline Events */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
            Prochains rendez-vous programmés
          </h3>

          {events.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground shadow-xs">
              <CalendarIcon className="w-8 h-8 mx-auto mb-2 opacity-30 text-primary" />
              <p className="font-semibold text-xs">Aucun événement à venir</p>
            </div>
          ) : (
            events.map((event) => {
              const isPast = new Date(event.date).getTime() < new Date().getTime();

              return (
                <div
                  key={event.id}
                  className={`bg-card border rounded-xl p-4 shadow-xs flex items-start space-x-4 rtl:space-x-reverse transition-all ${
                    event.isUrgent
                      ? 'border-warning/50 bg-warning/5'
                      : 'border-border hover:border-primary/40'
                  }`}
                >
                  <div
                    className={`p-3 rounded-xl shrink-0 mt-0.5 ${
                      event.category === 'birth'
                        ? 'bg-warning/10 text-warning'
                        : event.category === 'health'
                        ? 'bg-info/10 text-info'
                        : event.category === 'eid'
                        ? 'bg-success/10 text-success'
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    {event.category === 'birth' && <Baby className="w-5 h-5" />}
                    {event.category === 'health' && <Stethoscope className="w-5 h-5" />}
                    {event.category === 'eid' && <Sparkles className="w-5 h-5" />}
                    {event.category === 'feed' && <Wheat className="w-5 h-5" />}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-foreground">{event.title}</h4>
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-accent text-foreground">
                        {event.date}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {event.description}
                    </p>

                    {event.isUrgent && (
                      <span className="inline-flex items-center space-x-1 rtl:space-x-reverse text-[11px] font-bold text-warning mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Action requise dans les 10 prochains jours</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right 1 Col: Key Agriculture Guide */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center space-x-1.5 rtl:space-x-reverse">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Repères de l'Éleveur Sardi</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-accent/40 rounded-lg">
                <strong className="text-foreground block mb-1">Durée de gestation :</strong>
                <p className="text-muted-foreground text-[11px]">
                  Exactement 147 à 152 jours (environ 5 mois). Préparer la litière sèche en paille 10 jours avant le terme.
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <strong className="text-foreground block mb-1">Sevrage des agneaux :</strong>
                <p className="text-muted-foreground text-[11px]">
                  Entre 60 et 90 jours après la naissance avec un poids moyen visé de 18 à 22 kg.
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <strong className="text-foreground block mb-1">Vaccin Entérotoxémie :</strong>
                <p className="text-muted-foreground text-[11px]">
                  Indispensable avant le début des régimes riches en grains d'orge pour éviter la mortalité brutale.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
