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

  const getStepData = (id: string, num: string, icon: any, color: string, bgColor: string): StepDetail => ({
    id,
    number: num,
    title: t(`lifecycle.${id}_title`),
    subtitle: t(`lifecycle.${id}_subtitle`),
    color,
    bgColor,
    icon,
    actions: (t(`lifecycle.${id}_actions`, { returnObjects: true }) as string[]) || [],
    tips: (t(`lifecycle.${id}_tips`, { returnObjects: true }) as string[]) || [],
    warnings: (t(`lifecycle.${id}_warnings`, { returnObjects: true }) as string[]) || [],
  });

  const steps: StepDetail[] = [
    getStepData('step1', '01', ShieldAlert, 'var(--ac)', 'var(--acs)'),
    getStepData('step2', '02', Wheat, '#F59E0B', 'rgba(245, 158, 11, 0.13)'),
    getStepData('step3', '03', Clock, '#3B82F6', 'rgba(59, 130, 246, 0.13)'),
    getStepData('step4', '04', Baby, '#22C55E', 'rgba(34, 197, 94, 0.13)'),
    getStepData('step5', '05', Scale, '#A855F7', 'rgba(168, 85, 247, 0.13)'),
    getStepData('step6', '06', Coins, '#22C55E', 'rgba(34, 197, 94, 0.13)'),
  ];

  const currentStep = steps.find((s) => s.id === activeStepId) || steps[0];
  const IconComponent = currentStep.icon;

  return (
    <div className="space-y-6 animate-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
            <span style={{ color: 'var(--ac)' }}>
              <BookOpen className="w-5 h-5" />
            </span>
            <span>{t('lifecycle.title')}</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('lifecycle.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-1.5 rtl:space-x-reverse px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'var(--s2)', border: '1px solid var(--line)', color: 'var(--ink)' }}>
          <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--ac)' }} />
          <span>{t('lifecycle.method_title')}</span>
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
              className="p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between space-y-2"
              style={{
                background: isActive ? 'var(--ac)' : 'var(--s1)',
                border: isActive ? '1px solid var(--ac)' : '1px solid var(--line)',
                color: isActive ? 'var(--btx)' : 'var(--ink)',
                boxShadow: isActive ? '0 6px 18px -6px var(--ac)' : 'var(--sh)',
              }}
            >
              <div className="flex items-center justify-between w-full">
                <span 
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    background: isActive ? 'rgba(255, 255, 255, 0.2)' : 'var(--s2)',
                    color: isActive ? 'var(--btx)' : 'var(--mut)',
                  }}
                >
                  {t('lifecycle.step_label', { number: step.number })}
                </span>
                <StepIcon className="w-4 h-4" style={{ color: isActive ? 'var(--btx)' : step.color }} />
              </div>
              <p className="text-xs font-bold truncate w-full">{step.title}</p>
            </button>
          );
        })}
      </div>

      {/* Active Step Detailed Content Card */}
      <div 
        className="rounded-2xl p-6 space-y-6 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        {/* Step Header */}
        <div className="flex items-start space-x-4 rtl:space-x-reverse" style={{ borderBottom: '1px solid var(--line)', paddingBottom: '1rem' }}>
          <div 
            className="p-4 rounded-2xl shrink-0"
            style={{ background: currentStep.bgColor, color: currentStep.color }}
          >
            <IconComponent className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ac)' }}>
              {t('lifecycle.protocol_title', { number: currentStep.number })}
            </span>
            <h3 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>{currentStep.title}</h3>
            <p className="text-xs" style={{ color: 'var(--mut)' }}>{currentStep.subtitle}</p>
          </div>
        </div>

        {/* 3 Main Guidance Blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Actions à Réaliser */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
              <CheckCircle2 className="w-4 h-4" style={{ color: '#22C55E' }} />
              <span>{t('lifecycle.mandatory_actions')}</span>
            </h4>

            <div className="space-y-2.5">
              {currentStep.actions.map((act, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl flex items-start space-x-3 rtl:space-x-reverse text-xs leading-relaxed transition-all duration-200 hover:-translate-y-1"
                  style={{
                    background: 'var(--s2)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <span 
                    className="w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5"
                    style={{ background: 'var(--acs)', color: 'var(--ac)' }}
                  >
                    {idx + 1}
                  </span>
                  <span style={{ color: 'var(--ink)' }}>{act}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Astuces & Avertissements */}
          <div className="space-y-4">
            {/* Conseils d'expert */}
            <div 
              className="rounded-xl p-4 space-y-2 transition-all duration-200 hover:-translate-y-1"
              style={{ background: 'rgba(34, 197, 94, 0.13)', border: '1px solid rgba(34, 197, 94, 0.2)' }}
            >
              <h4 className="text-xs font-bold flex items-center space-x-1.5 rtl:space-x-reverse uppercase" style={{ color: '#22C55E' }}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('lifecycle.pro_tips')}</span>
              </h4>
              <ul className="space-y-2 text-xs" style={{ color: 'var(--mut)' }}>
                {currentStep.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start space-x-2 rtl:space-x-reverse">
                    <span style={{ color: '#22C55E', fontWeight: 'bold' }}>•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Avertissement / Erreurs à éviter */}
            <div 
              className="rounded-xl p-4 space-y-2 transition-all duration-200 hover:-translate-y-1"
              style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
            >
              <h4 className="text-xs font-bold flex items-center space-x-1.5 rtl:space-x-reverse uppercase" style={{ color: '#EF4444' }}>
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t('lifecycle.critical_errors')}</span>
              </h4>
              <ul className="space-y-2 text-xs" style={{ color: 'var(--mut)' }}>
                {currentStep.warnings.map((warn, idx) => (
                  <li key={idx} className="flex items-start space-x-2 rtl:space-x-reverse">
                    <span style={{ color: '#EF4444', fontWeight: 'bold' }}>⚠️</span>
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