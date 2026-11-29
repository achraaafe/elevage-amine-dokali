import React, { useState, useEffect } from 'react';
import { Shell } from './components/layout/Shell';
import { CommandPalette } from './components/command-palette/CommandPalette';
import { DashboardView } from './modules/dashboard/DashboardView';
import { AnimalsView } from './modules/animals/AnimalsView';
import { FinanceView } from './modules/finance/FinanceView';
import { SettingsView } from './modules/settings/SettingsView';
import { BreedingView } from './modules/breeding/BreedingView';
import { WeightsView } from './modules/weights/WeightsView';
import { HealthView } from './modules/health/HealthView';
import { FeedingView } from './modules/feeding/FeedingView';
import { GenealogyView } from './modules/genealogy/GenealogyView';
import { CalendarView } from './modules/calendar/CalendarView';
import { ReportsView } from './modules/reports/ReportsView';
import { LifecycleWorkflowView } from './modules/lifecycle/LifecycleWorkflowView';
import { LoginView } from './modules/auth/LoginView';
import { useTranslation } from 'react-i18next';
import { HeartHandshake, Baby, Stethoscope, Wheat, Calendar, Layers } from 'lucide-react';

export default function App() {
  const { t } = useTranslation();
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Vérifier l'authentification via localStorage
    const checkAuth = () => {
      const auth = localStorage.getItem('isAuthenticated');
      setIsAuthenticated(auth === 'true');
      setLoading(false);
    };

    checkAuth();
  }, []);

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
      case 'workflow':
        return <LifecycleWorkflowView />;
      case 'animals':
        return <AnimalsView />;
      case 'finance':
        return <FinanceView />;
      case 'settings':
        return <SettingsView />;
      case 'breeding':
      case 'births':
        return <BreedingView />;
      case 'weights':
        return <WeightsView />;
      case 'health':
        return <HealthView />;
      case 'feeding':
        return <FeedingView />;
      case 'genealogy':
        return <GenealogyView />;
      case 'calendar':
        return <CalendarView />;
      case 'reports':
        return <ReportsView />;
      case 'groups':
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <Layers className="w-10 h-10 mx-auto text-primary opacity-60" />
            <h3 className="text-base font-bold text-foreground">{t('nav.groups')}</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              {t('groups_description')}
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
      {loading ? (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : !isAuthenticated ? (
        <LoginView />
      ) : (
        <Shell
          currentView={currentView}
          onNavigate={(view) => setCurrentView(view)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        >
          {renderCurrentView()}
        </Shell>
      )}

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(view) => setCurrentView(view)}
        onAction={handleAction}
      />
    </>
  );
}





