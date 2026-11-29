import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Search,
  LayoutDashboard,
  HeartHandshake,
  Stethoscope,
  Wheat,
  Coins,
  Settings,
  PlusCircle,
  X,
} from 'lucide-react';
import { SheepIcon } from '../ui/SheepIcon';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
  onAction: (action: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onAction,
}) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // parent toggles
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navigationItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: 'animals', label: t('nav.all_animals'), icon: SheepIcon },
    { id: 'breeding', label: t('nav.breeding'), icon: HeartHandshake },
    { id: 'health', label: t('nav.treatments'), icon: Stethoscope },
    { id: 'feeding', label: t('nav.feed_inventory'), icon: Wheat },
    { id: 'finance', label: t('nav.finance_dashboard'), icon: Coins },
    { id: 'settings', label: t('nav.settings'), icon: Settings },
  ];

  const quickActions = [
    { id: 'register_animal', label: t('dashboard.register_animal') },
    { id: 'record_birth', label: t('dashboard.record_birth') },
    { id: 'record_treatment', label: t('dashboard.record_treatment') },
    { id: 'record_expense', label: t('dashboard.record_expense') },
    { id: 'record_sale', label: t('dashboard.record_sale') },
  ];

  const filteredNav = navigationItems.filter((item) =>
    item.label.toLowerCase().includes(search.toLowerCase())
  );

  const filteredActions = quickActions.filter((item) =>
    item.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        <div className="flex items-center px-4 py-3 border-b border-border">
          <Search className="w-5 h-5 text-muted-foreground me-3" />
          <input
            type="text"
            className="flex-1 bg-transparent text-sm focus:outline-hidden placeholder:text-muted-foreground"
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted-foreground hover:bg-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-4">
          {filteredNav.length > 0 && (
            <div>
              <div className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase">
                {t('nav.general')}
              </div>
              <div className="mt-1 space-y-1">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id);
                        onClose();
                      }}
                      className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-accent text-foreground transition-colors cursor-pointer text-start"
                    >
                      <Icon className="w-4 h-4 me-3 text-primary" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredActions.length > 0 && (
            <div>
              <div className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase">
                {t('dashboard.quick_actions')}
              </div>
              <div className="mt-1 space-y-1">
                {filteredActions.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => {
                      onAction(action.id);
                      onClose();
                    }}
                    className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-accent text-foreground transition-colors cursor-pointer text-start"
                  >
                    <PlusCircle className="w-4 h-4 me-3 text-success" />
                    <span>{action.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredNav.length === 0 && filteredActions.length === 0 && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              {t('common.no_results_for', { search })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};