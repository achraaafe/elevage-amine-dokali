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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <CalendarIcon className="w-5 h-5 text-primary" />
            <span>{t('calendar.title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('calendar.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse text-xs text-muted-foreground bg-accent/40 px-3 py-1.5 rounded-lg border border-border">
          <Clock className="w-4 h-4 text-primary" />
          <span>{t('calendar.season_title')}</span>
        </div>
      </div>

      {/* Timeline List of Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Timeline Events */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
            {t('calendar.upcoming_title')}
          </h3>

          {events.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground shadow-xs">
              <CalendarIcon className="w-8 h-8 mx-auto mb-2 opacity-30 text-primary" />
              <p className="font-semibold text-xs">{t('calendar.no_events')}</p>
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
          <div className="bg-card border border-border rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center space-x-1.5 rtl:space-x-reverse">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>{t('calendar.breeder_tips_title')}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-accent/40 rounded-lg">
                <strong className="text-foreground block mb-1">{t('calendar.gestation_duration_title')}</strong>
                <p className="text-muted-foreground text-[11px]">
                  {t('calendar.gestation_duration_desc')}
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <strong className="text-foreground block mb-1">{t('calendar.weaning_title')}</strong>
                <p className="text-muted-foreground text-[11px]">
                  {t('calendar.weaning_desc')}
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <strong className="text-foreground block mb-1">{t('calendar.vaccine_title')}</strong>
                <p className="text-muted-foreground text-[11px]">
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