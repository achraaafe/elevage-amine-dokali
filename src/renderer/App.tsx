import React, { useState } from 'react';
import { Shell } from './components/layout/Shell';
import { CommandPalette } from './components/command-palette/CommandPalette';
import { DashboardView } from './modules/dashboard/DashboardView';
import { AnimalsView } from './modules/animals/AnimalsView';
import { FinanceView } from './modules/finance/FinanceView';
import { SettingsView } from './modules/settings/SettingsView';
import { useTranslation } from 'react-i18next';
import { HeartHandshake, Baby, Stethoscope, Wheat, Calendar, Layers } from 'lucide-react';

export default function App() {
  const { t } = useTranslation();
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  const handleAction = (action: string) => {
    if (action === 'register_animal') {
      setCurrentView('animals');
    } else if (action === 'record_expense' || action === 'record_sale') {
      setCurrentView('finance');
    } else if (action === 'record_birth') {
      setCurrentView('births');
    } else if (action === 'record_treatment') {
      setCurrentView('health');
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView
            onAction={handleAction}
            onNavigate={(view) => setCurrentView(view)}
          />
        );
      case 'animals':
        return <AnimalsView />;
      case 'finance':
        return <FinanceView />;
      case 'settings':
        return <SettingsView />;
      case 'breeding':
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <HeartHandshake className="w-10 h-10 mx-auto text-primary opacity-60" />
            <h3 className="text-base font-bold text-foreground">{t('nav.breeding')}</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Planification des saillies naturelles et contrôlées, attribution des béliers reproducteurs Sardi aux lots de brebis.
            </p>
          </div>
        );
      case 'births':
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <Baby className="w-10 h-10 mx-auto text-warning opacity-60" />
            <h3 className="text-base font-bold text-foreground">{t('nav.births')}</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Enregistrement des agnelages, prolificité, taux de mortalité néonatale et filiation directe.
            </p>
          </div>
        );
      case 'health':
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <Stethoscope className="w-10 h-10 mx-auto text-info opacity-60" />
            <h3 className="text-base font-bold text-foreground">{t('nav.treatments')}</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Carnet sanitaire individuel et collectif, déparasitage, vaccination enterotoxémie, respect des délais d'attente.
            </p>
          </div>
        );
      case 'feeding':
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <Wheat className="w-10 h-10 mx-auto text-warning opacity-60" />
            <h3 className="text-base font-bold text-foreground">{t('nav.feed_inventory')}</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Gestion des rations alimentaires (foin, orge, concentré) et seuils d'alerte pour le stock de fourrage.
            </p>
          </div>
        );
      case 'calendar':
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <Calendar className="w-10 h-10 mx-auto text-primary opacity-60" />
            <h3 className="text-base font-bold text-foreground">{t('nav.calendar')}</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Planning des mises bas prévues, rappels de vaccinations et calendrier de préparation de l'Aïd.
            </p>
          </div>
        );
      case 'groups':
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <Layers className="w-10 h-10 mx-auto text-primary opacity-60" />
            <h3 className="text-base font-bold text-foreground">{t('nav.groups')}</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Organisation des animaux par parcs, bergeries, pâturages ou lots d'engraissement.
            </p>
          </div>
        );
      default:
        return (
          <DashboardView
            onAction={handleAction}
            onNavigate={(view) => setCurrentView(view)}
          />
        );
    }
  };

  return (
    <>
      <Shell
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      >
        {renderCurrentView()}
      </Shell>

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(view) => setCurrentView(view)}
        onAction={handleAction}
      />
    </>
  );
}
