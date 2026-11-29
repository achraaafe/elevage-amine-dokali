import React, { useState, useEffect } from 'react';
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
  Menu,
  Cloud,
  CloudOff,
  RefreshCw,
  CheckCircle,
} from 'lucide-react';
import { SheepIcon } from '../ui/SheepIcon';
import { getSyncStatus, onSyncStatusChange, type SyncStatus } from '../../../services/sync';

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
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced');

  useEffect(() => {
    setSyncStatus(getSyncStatus());
    const unsubscribe = onSyncStatusChange(setSyncStatus);
    return unsubscribe;
  }, []);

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
        { id: 'workflow', label: t('nav.guide'), icon: BookOpen },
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
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-foreground">
      {/* SIDEBAR */}
      <aside
        className={`relative flex flex-col border-r border-border/50 glass transition-all duration-300 ease-out ${
          collapsed ? 'w-[78px]' : 'w-[296px]'
        }`}
      >
        {/* Farm Brand Header */}
        <div className="flex items-center h-16 px-4 border-b border-border/50">
          {!collapsed ? (
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 ring-1 ring-indigo-500/30 transition-transform hover:scale-105 animate-gradient">
                <SheepIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-sm font-bold tracking-tight gradient-text truncate">
                  {t('shell.farm_name')}
                </h1>
                <p className="text-[9px] text-muted-foreground uppercase tracking-[0.2em]">
                  {t('shell.manager')}
                </p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 ring-1 ring-indigo-500/30 animate-gradient">
              <SheepIcon className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navigationSections.map((section, idx) => (
            <div key={idx} className="animate-slideIn" style={{ animationDelay: `${idx * 50}ms` }}>
              {!collapsed && (
                <div className="px-2 mb-2 text-[10px] font-semibold tracking-widest text-muted-foreground/70 uppercase">
                  {section.title}
                </div>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={`group w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl transition-all duration-200 card-hover ${
                        isActive
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                      } ${collapsed ? 'justify-center' : 'justify-start'}`}
                    >
                      <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? '' : 'group-hover:scale-110 transition-transform'}`} />
                      {!collapsed && <span className="text-sm font-medium truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-border">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 px-2 py-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all hover:scale-105 active:scale-95"
            title={collapsed ? t('shell.expand') : t('shell.collapse')}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-xs font-medium">{t('shell.collapse')}</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* TOP BAR */}
        <header className="h-16 border-b border-border/50 glass px-6 flex items-center justify-between shrink-0">
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 hover:from-slate-200 hover:to-slate-300 dark:hover:from-slate-700 dark:hover:to-slate-600 border border-border/60 text-sm text-muted-foreground transition-all hover:shadow-lg hover:shadow-indigo-500/5 hover:scale-[1.01] active:scale-[0.99] group"
          >
            <Search className="w-4 h-4 group-hover:text-indigo-500 transition-colors" />
            <span className="flex-1 text-left truncate">{t('common.search')}</span>
            <kbd className="text-[10px] bg-white dark:bg-slate-800 border border-border/60 px-2 py-0.5 rounded-lg font-mono text-muted-foreground">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all hover:scale-105 active:scale-95"
            >
              <Languages className="w-4 h-4" />
              <span className="uppercase font-medium">{i18n.language}</span>
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all hover:scale-105 active:scale-95"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className="w-px h-6 bg-border/60 mx-2" />
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all card-hover ${
              syncStatus === 'synced' 
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                : syncStatus === 'syncing'
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                : syncStatus === 'offline'
                ? 'bg-red-500/10 text-red-500 border-red-500/20'
                : 'bg-muted text-muted-foreground border-border'
            }`}>
              {syncStatus === 'synced' && <CheckCircle className="w-4 h-4" />}
              {syncStatus === 'syncing' && <RefreshCw className="w-4 h-4 animate-spin" />}
              {syncStatus === 'offline' && <CloudOff className="w-4 h-4" />}
              {syncStatus === 'pending' && <Cloud className="w-4 h-4" />}
              <span className="text-xs font-medium">
                {syncStatus === 'synced' && t('shell.sync')}
                {syncStatus === 'syncing' && t('shell.syncing')}
                {syncStatus === 'offline' && t('shell.offline')}
                {syncStatus === 'pending' && t('shell.to_sync')}
              </span>
            </div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="h-full p-6 lg:p-8 max-w-[1600px] mx-auto animate-fadeIn">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};