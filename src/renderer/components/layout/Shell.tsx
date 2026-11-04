import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  HeartHandshake,
  Baby,
  Stethoscope,
  Wheat,
  Coins,
  Settings,
  Search,
  Moon,
  Sun,
  Languages,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Calendar,
  Layers,
  Scale,
  GitFork,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import { SheepIcon } from '../ui/SheepIcon';

interface ShellProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenCommandPalette: () => void;
  children: React.ReactNode;
}

export const Shell: React.FC<ShellProps> = ({
  currentView,
  onNavigate,
  onOpenCommandPalette,
  children,
}) => {
  const { t, i18n } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.classList.contains('dark')
  );

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(nextLang);
  };

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
      localStorage.setItem('sardi_theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
      localStorage.setItem('sardi_theme', 'dark');
    }
  };

  const navigationSections = [
    {
      title: t('nav.general'),
      items: [
        { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
        { id: 'workflow', label: 'Guide & Organisation', icon: BookOpen },
        { id: 'calendar', label: t('nav.calendar'), icon: Calendar },
      ],
    },
    {
      title: t('nav.livestock'),
      items: [
        { id: 'animals', label: t('nav.all_animals'), icon: SheepIcon },
        { id: 'breeding', label: t('nav.breeding'), icon: HeartHandshake },
        { id: 'births', label: t('nav.births'), icon: Baby },
        { id: 'weights', label: t('nav.weights'), icon: Scale },
        { id: 'genealogy', label: t('nav.genealogy'), icon: GitFork },
      ],
    },
    {
      title: t('nav.health'),
      items: [
        { id: 'health', label: t('nav.treatments'), icon: Stethoscope },
      ],
    },
    {
      title: t('nav.operations'),
      items: [
        { id: 'feeding', label: t('nav.feed_inventory'), icon: Wheat },
      ],
    },
    {
      title: t('nav.finance'),
      items: [
        { id: 'finance', label: t('nav.finance_dashboard'), icon: Coins },
      ],
    },
    {
      title: t('nav.analytics'),
      items: [
        { id: 'reports', label: t('nav.reports'), icon: BarChart3 },
      ],
    },
    {
      title: t('nav.system'),
      items: [
        { id: 'settings', label: t('nav.settings'), icon: Settings },
      ],
    },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground font-sans">
      {/* SIDEBAR */}
      <aside
        className={`flex flex-col border-e border-border bg-card transition-all duration-200 select-none ${
          collapsed ? 'w-18' : 'w-64'
        }`}
      >
        {/* Farm Brand Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          {!collapsed && (
            <div className="flex items-center space-x-2 rtl:space-x-reverse overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-xs">
                S
              </div>
              <div className="truncate">
                <h1 className="text-sm font-bold tracking-tight text-foreground truncate">
                  SARDI FARM
                </h1>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  Manager 2026
                </p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 mx-auto rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-xs">
              S
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
            title={collapsed ? 'Agrandir' : 'Réduire'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            ) : (
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            )}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
          {navigationSections.map((section, idx) => (
            <div key={idx}>
              {!collapsed && (
                <div className="px-3 mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {section.title}
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-xs'
                          : 'text-foreground hover:bg-accent'
                      } ${collapsed ? 'justify-center' : 'justify-start'}`}
                    >
                      <Icon className={`w-4 h-4 ${collapsed ? '' : 'me-3'} shrink-0`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer with Offline Badge */}
        <div className="p-3 border-t border-border">
          <div className="flex items-center justify-center space-x-1.5 rtl:space-x-reverse bg-accent/60 rounded-lg p-2 text-xs text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5 text-success shrink-0" />
            {!collapsed && <span className="text-[11px] truncate">{t('common.offline_badge')}</span>}
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* TOP BAR */}
        <header className="h-14 border-b border-border bg-card/60 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
          {/* Global Search Button */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center space-x-2 rtl:space-x-reverse bg-accent/50 hover:bg-accent px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground transition-colors cursor-pointer w-72"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="flex-1 text-start truncate">{t('common.search')}</span>
            <kbd className="text-[10px] bg-background border border-border px-1.5 py-0.5 rounded-sm font-mono">
              Ctrl+K
            </kbd>
          </button>

          {/* Right Header Actions: Theme & Language Switcher */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1 rtl:space-x-reverse px-2.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-accent transition-colors cursor-pointer"
              title="Changer de langue / تغيير اللغة"
            >
              <Languages className="w-3.5 h-3.5 text-primary" />
              <span>{i18n.language === 'fr' ? 'العربية' : 'Français'}</span>
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-border text-foreground hover:bg-accent transition-colors cursor-pointer"
              title="Changer de thème"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-warning" />
              ) : (
                <Moon className="w-4 h-4 text-foreground" />
              )}
            </button>
          </div>
        </header>

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-6 bg-background">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
