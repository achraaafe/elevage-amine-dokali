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
import { useAnimalsStore } from '../../store/useAnimalsStore';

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
  const { animals, fetchAnimals } = useAnimalsStore();
  const [gestations, setGestations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      fetchAnimals();
      if (window.api) {
        const gRes = await window.api.getGestations();
        if (gRes.success) setGestations(gRes.data || []);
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
          title: t('calendar.expected_birth', { tag: ewe?.tagNumber || `#${g.eweId}` }),
          date: g.expectedDueDate,
          category: 'birth' as const,
          description: `${t('calendar.gestation_complete')} (${daysLeft} ${t('health.days')})`,
          isUrgent: daysLeft <= 10,
        };
      }),

    // Standard Seasonal Milestones for Moroccan Sardi Farming
    {
      id: 'eid-prep',
      title: t('calendar.fattening_title'),
      date: '2027-02-15',
      category: 'eid' as const,
      description: t('calendar.fattening_desc'),
      isUrgent: false,
    },
    {
      id: 'health-vaccin',
      title: t('calendar.vaccine_campaign_title'),
      date: '2026-12-01',
      category: 'health' as const,
      description: t('calendar.vaccine_campaign_desc'),
      isUrgent: false,
    },
    {
      id: 'deworm-winter',
      title: t('calendar.deworming_title'),
      date: '2026-11-25',
      category: 'health' as const,
      description: t('calendar.deworming_desc'),
      isUrgent: true,
    },
    {
      id: 'shear-spring',
      title: t('calendar.shearing_title'),
      date: '2027-03-20',
      category: 'feed' as const,
      description: t('calendar.shearing_desc'),
      isUrgent: false,
    },
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6 animate-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
            <span style={{ color: 'var(--ac)' }}>
              <CalendarIcon className="w-5 h-5" />
            </span>
            <span>{t('calendar.title')}</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('calendar.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse text-xs rounded-lg px-3 py-1.5" style={{ background: 'var(--s2)', border: '1px solid var(--line)', color: 'var(--ink)' }}>
          <Clock className="w-4 h-4" style={{ color: 'var(--ac)' }} />
          <span>{t('calendar.season_title')}</span>
        </div>
      </div>

      {/* Timeline List of Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Timeline Events */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--mut)' }}>
            {t('calendar.upcoming_title')}
          </h3>

          {events.length === 0 ? (
            <div 
              className="p-10 text-center rounded-xl"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                boxShadow: 'var(--sh)',
                backdropFilter: 'blur(10px) saturate(150%)',
              }}
            >
              <CalendarIcon className="w-8 h-8 mx-auto mb-2 opacity-30" style={{ color: 'var(--ac)' }} />
              <p className="font-semibold text-xs" style={{ color: 'var(--ink)' }}>{t('calendar.no_events')}</p>
            </div>
          ) : (
            events.map((event) => {
              const isPast = new Date(event.date).getTime() < new Date().getTime();

              return (
                <div
                  key={event.id}
                  className="p-4 rounded-xl flex items-start space-x-4 rtl:space-x-reverse transition-all duration-200 hover:-translate-y-1"
                  style={{
                    background: 'var(--s1)',
                    border: event.isUrgent ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid var(--line)',
                    boxShadow: 'var(--sh)',
                    backdropFilter: 'blur(10px) saturate(150%)',
                  }}
                >
                  <div
                    className="p-3 rounded-xl shrink-0 mt-0.5"
                    style={{
                      background: event.category === 'birth'
                        ? 'rgba(245, 158, 11, 0.13)'
                        : event.category === 'health'
                        ? 'rgba(59, 130, 246, 0.13)'
                        : event.category === 'eid'
                        ? 'rgba(34, 197, 94, 0.13)'
                        : 'var(--acs)',
                    }}
                  >
                    <span style={{ color: event.category === 'birth' ? '#F59E0B' : event.category === 'health' ? '#3B82F6' : event.category === 'eid' ? '#22C55E' : 'var(--ac)' }}>
                      {event.category === 'birth' && <Baby className="w-5 h-5" />}
                      {event.category === 'health' && <Stethoscope className="w-5 h-5" />}
                      {event.category === 'eid' && <Sparkles className="w-5 h-5" />}
                      {event.category === 'feed' && <Wheat className="w-5 h-5" />}
                    </span>
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{event.title}</h4>
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md" style={{ background: 'var(--s2)', color: 'var(--ink)' }}>
                        {event.date}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed" style={{ color: 'var(--mut)' }}>
                      {event.description}
                    </p>

                    {event.isUrgent && (
                      <span className="inline-flex items-center space-x-1 rtl:space-x-reverse text-[11px] font-bold mt-1" style={{ color: '#F59E0B' }}>
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{t('calendar.action_required')}</span>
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
          <div 
            className="p-5 rounded-xl space-y-4 transition-all duration-200 hover:-translate-y-1"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              boxShadow: 'var(--sh)',
              backdropFilter: 'blur(10px) saturate(150%)',
            }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 rtl:space-x-reverse" style={{ color: 'var(--mut)' }}>
              <Sparkles className="w-4 h-4" style={{ color: 'var(--ac)' }} />
              <span>{t('calendar.breeder_tips_title')}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg" style={{ background: 'var(--s2)' }}>
                <strong className="block mb-1" style={{ color: 'var(--ink)' }}>{t('calendar.gestation_duration_title')}</strong>
                <p className="text-[11px]" style={{ color: 'var(--mut)' }}>
                  {t('calendar.gestation_duration_desc')}
                </p>
              </div>

              <div className="p-3 rounded-lg" style={{ background: 'var(--s2)' }}>
                <strong className="block mb-1" style={{ color: 'var(--ink)' }}>{t('calendar.weaning_title')}</strong>
                <p className="text-[11px]" style={{ color: 'var(--mut)' }}>
                  {t('calendar.weaning_desc')}
                </p>
              </div>

              <div className="p-3 rounded-lg" style={{ background: 'var(--s2)' }}>
                <strong className="block mb-1" style={{ color: 'var(--ink)' }}>{t('calendar.vaccine_title')}</strong>
                <p className="text-[11px]" style={{ color: 'var(--mut)' }}>
                  {t('calendar.vaccine_desc')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};