import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Heart,
  Baby,
  Scale,
  Wheat,
  Coins,
  Skull,
  Stethoscope,
  Sparkles,
  Layers,
  Clock,
  BookOpen,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';

interface StepDetail {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  color: string;
  bgColor: string;
  icon: any;
  actions: string[];
  tips: string[];
  warnings: string[];
}

export const LifecycleWorkflowView: React.FC = () => {
  const { t } = useTranslation();
  const [activeStepId, setActiveStepId] = useState<string>('step1');

  const steps: StepDetail[] = [
    {
      id: 'step1',
      number: '01',
      title: 'Arrivée du mouton (Dkhoul l’Hawli)',
      subtitle: 'Achat au souk ou transport externe : Protocole d’accueil et quarantaine',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      icon: ShieldAlert,
      actions: [
        'Mise en quarantaine obligatoire de 15 jours dans un box séparé (ne jamais mélanger directement avec le troupeau existant).',
        'Pesée d’entrée immédiate pour avoir la base de calcul du gain de poids.',
        'Pose de la boucle ou du collier d’identification visuelle.',
        'Traitement antiparasitaire complet (interne contre les vers + externe contre la gale et les tiques).',
        'Injection de vitamines anti-stress (Complexe AD3E + Sélénium).',
      ],
      tips: [
        'Donner uniquement du bon foin sec et de l’eau tempérée pendant les 24 premières heures pour reposer le rumen après le transport.',
        'Observer les excréments et la respiration durant les 3 premiers jours.',
      ],
      warnings: [
        'Ne jamais donner de céréales (orge ou maïs) à volonté dès le premier jour sous peine de provoquer une entérotoxémie mortelle (Boubana).',
      ],
    },
    {
      id: 'step2',
      number: '02',
      title: 'Programme d’Alimentation & Engraissement (L’3alfa)',
      subtitle: 'Les 3 phases indispensables pour un bélier Sardi lourd et bien conformé',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      icon: Wheat,
      actions: [
        'Phase 1 - Adaptation (Jours 1 à 20) : 80% Foin + 20% Céréales concassées introduites progressivement.',
        'Phase 2 - Croissance (Jours 21 à 60) : Ration équilibrée 60% grains (orge + son de blé) + 40% fourrage (luzerne/foin).',
        'Phase 3 - Finition Aïd el-Adha (Derniers 45 jours) : Ration riche pour développer le coffre large, le dos droit et la graisse blanche bien répartie.',
        'Mise à disposition permanente de pierres à lécher minérales (blocs de sel enrichis en oligo-éléments).',
      ],
      tips: [
        'Distribuer l’aliment à des heures fixes (ex: 8h le matin et 17h l’après-midi) pour stabiliser la digestion.',
        'L’orge concassée est mieux valorisée par le bélier que l’orge entière (gain de 15% d’efficacité).',
      ],
      warnings: [
        'Changer de régime de façon brutale est la cause n°1 de mort subite chez l’agneau à l’engraissement.',
      ],
    },
    {
      id: 'step3',
      number: '03',
      title: 'Naissance & Maternité (Zyada Jdida)',
      subtitle: 'De la première heure de vie jusqu’au sevrage réussi',
      color: 'text-info',
      bgColor: 'bg-info/10',
      icon: Baby,
      actions: [
        'Les 6 premières heures : S’assurer absolument que l’agneau a tété le Colostrum (L’khebya) pour acquérir ses anticorps vitaux.',
        'Désinfection immédiate du cordon ombilical avec de la teinture d’iode à 7% pour bloquer les infections.',
        'Pesée de naissance (poids de référence : entre 3.5 et 5 kg pour un Sardi).',
        'Accès précoce à un "coin agneaux" (creep-feeding) avec du foin de luzerne fin et un peu d’orge concassée dès la 3ème semaine.',
        'Sevrage définitif entre 75 et 90 jours (poids cible : 20 à 25 kg).',
      ],
      tips: [
        'Isoler la mère et ses agneaux dans une case individuelle d’agnelage pendant 48 heures pour renforcer le lien maternel.',
      ],
      warnings: [
        'Un agneau qui n’a pas bu de colostrum dans les 12h a 80% de risque de mortalité.',
      ],
    },
    {
      id: 'step4',
      number: '04',
      title: 'Gestion de la Maladie & Isolement (7alat L’Mrad)',
      subtitle: 'Détection rapide, infirmerie et respect de la sécurité alimentaire',
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
      icon: Stethoscope,
      actions: [
        'Détecter immédiatement les signes d’alerte : animal isolé du groupe, oreilles pendantes, nez qui coule, diarrhée ou refus de s’alimenter.',
        'Déplacement immédiat vers le box infirmerie pour éviter toute contagion.',
        'Prise de température rectale (normale chez le mouton : entre 38.5°C et 39.5°C).',
        'Enregistrement de la maladie et du médicament administré dans le carnet sanitaire de l’application.',
        'Surveillance stricte du délai d’attente viande (ne jamais vendre tant que le délai n’est pas écoulé).',
      ],
      tips: [
        'Toujours avoir une pharmacie de premiers secours prête : thermomètre, seringues stériles, désinfectant, antibiotique à large spectre, sérum antitétanique.',
      ],
      warnings: [
        'Vendre un animal traité sous antibiotique est une infraction grave pour la santé du consommateur.',
      ],
    },
    {
      id: 'step5',
      number: '05',
      title: 'Gestion des Décès & Pertes (7alat L’Wafat)',
      subtitle: 'Déclaration, analyse de la cause et protection du troupeau restant',
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
      icon: Skull,
      actions: [
        'Déclarer immédiatement le décès dans l’application (statut "Mort") pour tenir le registre légal à jour.',
        'Noter la cause présumée (entérotoxémie, météorisation/ballonnement, calculs urinaires, infection respiratoire).',
        'Si la cause est infectieuse : traiter immédiatement en préventif les autres animaux du même lot.',
        'Évacuation hygiénique rapide selon les règles sanitaires (enfouissement avec chaux vive).',
      ],
      tips: [
        'Analyser le registre des décès chaque fin de saison : un taux de perte normal en élevage ovin doit rester inférieur à 3-5%.',
      ],
      warnings: [
        'Ne jamais laisser un cadavre dans la bergerie : risque de prolifération bactérienne immédiate.',
      ],
    },
    {
      id: 'step6',
      number: '06',
      title: 'Vente & Bilan de Rentabilité (L’Bi3 & L’Aïd)',
      subtitle: 'Maximiser le bénéfice par bélier et calculer la marge nette exacte',
      color: 'text-success',
      bgColor: 'bg-success/10',
      icon: Coins,
      actions: [
        'Pesée finale avant la vente pour calculer le GMQ global (Gain Moyen Quotidien).',
        'Vérifier que l’animal est libéré de tout délai d’attente médicamenteux.',
        'Toilettage et préparation visuelle du bélier Sardi (brossage de la toison, mise en valeur des cornes et de la tête).',
        'Enregistrement de la transaction de vente dans le module Finances (recette MAD).',
        'Calcul automatique de la rentabilité : (Prix de vente) - (Prix d’achat + Coût de la ration + Soins) = Marge Nette Réelle !',
      ],
      tips: [
        'Pour l’Aïd el-Adha, un bélier avec un beau format de tête, de belles lunettes noires symétriques et de grandes cornes ouvertes se vend entre 25% et 40% plus cher.',
      ],
      warnings: [
        'Ne vendez pas au jugé sans connaître le coût réel de revient de votre bélier calculé par le système.',
      ],
    },
  ];

  const currentStep = steps.find((s) => s.id === activeStepId) || steps[0];
  const IconComponent = currentStep.icon;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <BookOpen className="w-5 h-5 text-primary" />
            <span>Guide & Protocole d’Organisation du Travail</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Le parcours méthodique de l'Hawli de A à Z : De l'arrivée à la bergerie jusqu'à la vente, naissances, soins et gestion des pertes
          </p>
        </div>

        <div className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent/60 px-3 py-1.5 rounded-lg border border-border text-xs text-foreground font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Méthode d’Élevage Professionnelle Sardi</span>
        </div>
      </div>

      {/* Horizontal Step Buttons Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {steps.map((step) => {
          const StepIcon = step.icon;
          const isActive = activeStepId === step.id;

          return (
            <button
              key={step.id}
              onClick={() => setActiveStepId(step.id)}
              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                isActive
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm ring-1 ring-primary'
                  : 'bg-card border-border hover:bg-accent/60 text-foreground'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}>
                  Étape {step.number}
                </span>
                <StepIcon className={`w-4 h-4 ${isActive ? 'text-primary-foreground' : step.color}`} />
              </div>
              <p className="text-xs font-bold truncate w-full">{step.title}</p>
            </button>
          );
        })}
      </div>

      {/* Active Step Detailed Content Card */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-6">
        {/* Step Header */}
        <div className="flex items-start space-x-4 rtl:space-x-reverse border-b border-border pb-4">
          <div className={`p-4 rounded-2xl ${currentStep.bgColor} ${currentStep.color} shrink-0`}>
            <IconComponent className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Protocole Opérationnel — Étape {currentStep.number}
            </span>
            <h3 className="text-lg font-bold text-foreground">{currentStep.title}</h3>
            <p className="text-xs text-muted-foreground">{currentStep.subtitle}</p>
          </div>
        </div>

        {/* 3 Main Guidance Blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Actions à Réaliser */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-1.5 rtl:space-x-reverse">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <span>Actions obligatoires à réaliser (Plan d'action)</span>
            </h4>

            <div className="space-y-2.5">
              {currentStep.actions.map((act, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-accent/30 border border-border flex items-start space-x-3 rtl:space-x-reverse text-xs leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-foreground">{act}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Astuces & Avertissements */}
          <div className="space-y-4">
            {/* Conseils d'expert */}
            <div className="bg-success/5 border border-success/20 rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-success flex items-center space-x-1.5 rtl:space-x-reverse uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Conseils de Kessab Pro</span>
              </h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {currentStep.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start space-x-2 rtl:space-x-reverse">
                    <span className="text-success font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Avertissement / Erreurs à éviter */}
            <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-destructive flex items-center space-x-1.5 rtl:space-x-reverse uppercase">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Erreurs critiques à éviter</span>
              </h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {currentStep.warnings.map((warn, idx) => (
                  <li key={idx} className="flex items-start space-x-2 rtl:space-x-reverse">
                    <span className="text-destructive font-bold">⚠️</span>
                    <span>{warn}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
