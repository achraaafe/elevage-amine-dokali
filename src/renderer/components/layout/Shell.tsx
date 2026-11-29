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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.classList.contains('dark')
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced');
  const [currentPalette, setCurrentPalette] = useState<'blue' | 'olive' | 'sand'>(
    (localStorage.getItem('sardi_palette') as 'blue' | 'olive' | 'sand') || 'blue'
  );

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

  const togglePalette = (palette: 'blue' | 'olive' | 'sand') => {
    const paletteMap: Record<string, string> = {
      blue: 'ciel',
      olive: 'olive',
      sand: 'sable'
    };
    document.documentElement.setAttribute('data-pal', paletteMap[palette]);
    localStorage.setItem('sardi_palette', palette);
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
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: 'var(--bg)', color: 'var(--ink)' }}>
      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-4" style={{ background: 'var(--s1)', borderBottom: '1px solid var(--line)' }}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 rounded-lg hover:bg-[var(--s2)] transition-colors"
            style={{ color: 'var(--ink)' }}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, var(--ac), var(--gold))' }}>
              <SheepIcon className="w-4 h-4" />
            </div>
            <span className="font-semibold text-sm">{t('shell.farm_name')}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Palette Switcher Mobile */}
          <div className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: 'var(--s2)', border: '1px solid var(--line)' }}>
            <button
              onClick={() => { togglePalette('blue'); setCurrentPalette('blue'); }}
              className="w-[18px] h-[18px] rounded-full transition-all"
              style={{
                background: 'linear-gradient(135deg, #3D6FCB, #5FB3C9)',
                border: currentPalette === 'blue' ? '2px solid var(--ink)' : '2px solid var(--bg)',
                outline: currentPalette === 'blue' ? '2px solid var(--bg)' : 'none'
              }}
              aria-label="Ciel palette"
              aria-pressed={currentPalette === 'blue'}
            />
            <button
              onClick={() => { togglePalette('olive'); setCurrentPalette('olive'); }}
              className="w-[18px] h-[18px] rounded-full transition-all"
              style={{
                background: 'linear-gradient(135deg, #4F7022, #B8862B)',
                border: currentPalette === 'olive' ? '2px solid var(--ink)' : '2px solid var(--bg)',
                outline: currentPalette === 'olive' ? '2px solid var(--bg)' : 'none'
              }}
              aria-label="Olive palette"
              aria-pressed={currentPalette === 'olive'}
            />
            <button
              onClick={() => { togglePalette('sand'); setCurrentPalette('sand'); }}
              className="w-[18px] h-[18px] rounded-full transition-all"
              style={{
                background: 'linear-gradient(135deg, #A84B25, #C58B2A)',
                border: currentPalette === 'sand' ? '2px solid var(--ink)' : '2px solid var(--bg)',
                outline: currentPalette === 'sand' ? '2px solid var(--bg)' : 'none'
              }}
              aria-label="Sable palette"
              aria-pressed={currentPalette === 'sand'}
            />
          </div>
          
          <button
            onClick={toggleLanguage}
            className="p-2 rounded-lg hover:bg-[var(--s2)] transition-colors"
            style={{ color: 'var(--ink)' }}
          >
            <Languages className="w-5 h-5" />
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-[var(--s2)] transition-colors"
            style={{ color: 'var(--ink)' }}
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:relative z-50 lg:z-auto flex flex-col transition-all duration-300 ease-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'w-[72px]' : 'w-[240px]'} h-screen lg:h-auto`}
        style={{ background: 'var(--s1)', borderInlineStart: '1px solid var(--line)' }}
      >
        {/* Farm Brand Header */}
        <div className="flex items-center h-16 px-4" style={{ borderBottom: '1px solid var(--line)' }}>
          {!collapsed ? (
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg" style={{ background: 'linear-gradient(135deg, var(--ac), var(--gold))' }}>
                <SheepIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-sm font-bold truncate" style={{ color: 'var(--ink)' }}>
                  {t('shell.farm_name')}
                </h1>
                <p className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--mut)' }}>
                  {t('shell.manager')}
                </p>
              </div>
              {/* Mobile close button */}
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="lg:hidden p-2 rounded-lg hover:bg-[var(--s2)]"
                style={{ color: 'var(--ink)' }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white shadow-lg" style={{ background: 'linear-gradient(135deg, var(--ac), var(--gold))' }}>
              <SheepIcon className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-4">
          {navigationSections.map((section, idx) => (
            <div key={idx}>
              {!collapsed && (
                <div className="px-2 mb-2 text-[12px] font-semibold tracking-wider uppercase" style={{ color: 'var(--mut)' }}>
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
                      onClick={() => {
                        onNavigate(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      title={collapsed ? item.label : undefined}
                      className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200"
                      style={{
                        background: isActive ? 'linear-gradient(270deg, var(--acs), transparent)' : 'transparent',
                        color: isActive ? 'var(--ac)' : 'var(--mut)'
                      }}
                    >
                      <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? '' : 'group-hover:scale-110 transition-transform'}`} />
                      {!collapsed && <span className="text-sm font-medium truncate">{item.label}</span>}
                      {isActive && (
                        <div 
                          className="absolute inset-block-end-0 w-[3px] rounded-full"
                          style={{ 
                            background: 'var(--ac)',
                            insetInlineEnd: '-14px',
                            position: 'absolute'
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="hidden lg:block p-3" style={{ borderTop: '1px solid var(--line)' }}>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 px-2 py-2 rounded-lg transition-all"
            style={{ color: 'var(--mut)' }}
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
      <div className="flex-1 flex flex-col h-full overflow-hidden pt-16 lg:pt-0">
        {/* TOP BAR - Desktop only */}
        <header className="hidden lg:flex h-16 items-center justify-between shrink-0 px-6" style={{ borderBottom: '1px solid var(--line)', background: 'color-mix(in srgb, var(--bg) 78%, transparent)', backdropFilter: 'blur(14px)' }}>
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg max-w-[460px] flex-1"
            style={{ background: 'var(--s1)', border: '1px solid var(--line)', color: 'var(--mut)' }}
          >
            <Search className="w-4 h-4" />
            <span className="flex-1 text-left truncate text-sm">{t('common.search')}</span>
            <kbd className="text-[10px] px-2 py-0.5 rounded font-mono" style={{ background: 'var(--s2)', border: '1px solid var(--line)', color: 'var(--mut)' }}>
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-1.5">
            {/* Palette Switcher */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: 'var(--s2)', border: '1px solid var(--line)' }}>
              <button
                onClick={() => { togglePalette('blue'); setCurrentPalette('blue'); }}
                className="w-[22px] h-[22px] rounded-full transition-all"
                style={{
                  background: 'linear-gradient(135deg, #3D6FCB, #5FB3C9)',
                  border: currentPalette === 'blue' ? '2px solid var(--ink)' : '2px solid var(--bg)',
                  outline: currentPalette === 'blue' ? '2px solid var(--bg)' : 'none'
                }}
                aria-label="Ciel palette"
                aria-pressed={currentPalette === 'blue'}
              />
              <button
                onClick={() => { togglePalette('olive'); setCurrentPalette('olive'); }}
                className="w-[22px] h-[22px] rounded-full transition-all"
                style={{
                  background: 'linear-gradient(135deg, #4F7022, #B8862B)',
                  border: currentPalette === 'olive' ? '2px solid var(--ink)' : '2px solid var(--bg)',
                  outline: currentPalette === 'olive' ? '2px solid var(--bg)' : 'none'
                }}
                aria-label="Olive palette"
                aria-pressed={currentPalette === 'olive'}
              />
              <button
                onClick={() => { togglePalette('sand'); setCurrentPalette('sand'); }}
                className="w-[22px] h-[22px] rounded-full transition-all"
                style={{
                  background: 'linear-gradient(135deg, #A84B25, #C58B2A)',
                  border: currentPalette === 'sand' ? '2px solid var(--ink)' : '2px solid var(--bg)',
                  outline: currentPalette === 'sand' ? '2px solid var(--bg)' : 'none'
                }}
                aria-label="Sable palette"
                aria-pressed={currentPalette === 'sand'}
              />
            </div>
            
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all"
              style={{ color: 'var(--mut)' }}
            >
              <Languages className="w-4 h-4" />
              <span className="uppercase font-medium">{i18n.language}</span>
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg transition-all"
              style={{ color: 'var(--mut)' }}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className="w-px h-6 mx-2" style={{ background: 'var(--line)' }} />
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
              syncStatus === 'synced' 
                ? 'text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
                : syncStatus === 'syncing'
                ? 'text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                : syncStatus === 'offline'
                ? 'text-red-600 dark:text-red-400 border-red-200 dark:border-red-800'
                : 'text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
            }`}>
              {syncStatus === 'synced' && <CheckCircle className="w-4 h-4" />}
              {syncStatus === 'syncing' && <RefreshCw className="w-4 h-4 animate-spin" />}
              {syncStatus === 'offline' && <CloudOff className="w-4 h-4" />}
              {syncStatus === 'pending' && <Cloud className="w-4 h-4" />}
              <span className="text-xs font-medium hidden sm:inline">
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
          <div className="h-full p-4 lg:p-6 max-w-[1280px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};