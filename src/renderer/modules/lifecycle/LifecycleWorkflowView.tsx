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
    getStepData('step1', '01', ShieldAlert, 'text-primary', 'bg-primary/10'),
    getStepData('step2', '02', Wheat, 'text-warning', 'bg-warning/10'),
    getStepData('step3', '03', Clock, 'text-info', 'bg-info/10'),
    getStepData('step4', '04', Baby, 'text-emerald-500', 'bg-emerald-500/10'),
    getStepData('step5', '05', Scale, 'text-purple-500', 'bg-purple-500/10'),
    getStepData('step6', '06', Coins, 'text-success', 'bg-success/10'),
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
            <span>{t('lifecycle.title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('lifecycle.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent/60 px-3 py-1.5 rounded-lg border border-border text-xs text-foreground font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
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
                  {t('lifecycle.step_label', { number: step.number })}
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
              {t('lifecycle.protocol_title', { number: currentStep.number })}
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
              <span>{t('lifecycle.mandatory_actions')}</span>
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
                <span>{t('lifecycle.pro_tips')}</span>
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
                <span>{t('lifecycle.critical_errors')}</span>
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