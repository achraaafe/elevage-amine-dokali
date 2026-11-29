import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Stethoscope,
  Plus,
  Calendar,
  X,
  Check,
  Clock,
  UserCheck,
  AlertTriangle,
  Users,
  CheckCircle2,
  XCircle,
  BellRing,
  Sparkles,
  Edit,
  Trash2,
  Filter,
} from 'lucide-react';
import { useAnimalsStore } from '../../store/useAnimalsStore';
import { useHealthStore } from '../../store/useHealthStore';

export const HealthView: React.FC = () => {
  const { t } = useTranslation();
  const { animals, fetchAnimals } = useAnimalsStore();
  const { treatments, campaigns, fetchTreatments, fetchCampaigns, addTreatment, addCampaign, removeTreatment, removeCampaign } = useHealthStore();
  const [activeTab, setActiveTab] = useState<'individual' | 'campaigns'>('campaigns');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [filterAnimalId, setFilterAnimalId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Individual Form State (With complete free typing)
  const [formData, setFormData] = useState({
    animalId: '',
    treatmentType: 'Vaccination',
    medicationName: '',
    dosage: '',
    administeredDate: new Date().toISOString().slice(0, 10),
    rappelDate: '',
    withdrawalDays: 0,
    vetName: '',
    cost: 0,
    notes: '',
  });

  // Collective Campaign Form State
  const [campaignForm, setCampaignForm] = useState({
    name: '',
    dosage: '2 ml',
    dateAdministered: new Date().toISOString().slice(0, 10),
    rappelDays: 30, // Jours avant rappel
    withdrawalDays: 21,
    selectedAnimalIds: [] as string[],
    selectAll: true,
  });

  useEffect(() => {
    fetchAnimals();
    fetchTreatments();
    fetchCampaigns();
    setLoading(false);
  }, []);

  const handleCreateIndividualTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!formData.animalId || !formData.medicationName.trim()) {
      setFormError(t('health.select_animal_medication'));
      return;
    }

    setFormLoading(true);
    console.log('Tentative de création de traitement:', formData);

    try {
      const success = await addTreatment({
        animalId: formData.animalId,
        treatmentType: formData.treatmentType.trim(),
        medicationName: formData.medicationName.trim(),
        dosage: formData.dosage.trim() || undefined,
        administeredDate: formData.administeredDate,
        withdrawalDays: parseInt(formData.withdrawalDays.toString()) || undefined,
        vetName: formData.vetName.trim() || undefined,
        cost: parseFloat(formData.cost.toString()) || undefined,
        notes: formData.notes.trim() + (formData.rappelDate ? ` | Rappel prévu le ${formData.rappelDate}` : '') || undefined,
      });

      console.log('Réponse de addTreatment:', success);

      if (success) {
        setFormSuccess(true);
        setTimeout(() => {
          setIsModalOpen(false);
          setFormSuccess(false);
          resetForm();
          fetchTreatments();
        }, 1500);
      } else {
        setFormError(t('health.treatment_error'));
      }
    } catch (err: any) {
      console.error('Erreur lors de la création:', err);
      setFormError(err.message || t('health.unknown_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteTreatment = async (id: string) => {
    if (window.confirm(t('health.delete_treatment_confirm'))) {
      try {
        await removeTreatment(id);
        fetchTreatments();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      animalId: '',
      treatmentType: 'Vaccination',
      medicationName: '',
      dosage: '',
      administeredDate: new Date().toISOString().slice(0, 10),
      rappelDate: '',
      withdrawalDays: 0,
      vetName: '',
      cost: 0,
      notes: '',
    });
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignForm.name.trim()) return;

    const rappel = new Date(campaignForm.dateAdministered);
    rappel.setDate(rappel.getDate() + (parseInt(campaignForm.rappelDays.toString()) || 30));
    const rappelDateStr = rappel.toISOString().slice(0, 10);

    try {
      const success = await addCampaign({
        name: campaignForm.name.trim(),
        dosage: campaignForm.dosage,
        dateAdministered: campaignForm.dateAdministered,
        rappelDate: rappelDateStr,
        withdrawalDays: parseInt(campaignForm.withdrawalDays.toString()) || undefined,
        notes: `Campagne collective pour ${campaignForm.selectedAnimalIds.length} animaux`,
        treatedAnimalIds: campaignForm.selectedAnimalIds,
      });

      if (success) {
        // Record individual treatments for each selected animal
        for (const animalId of campaignForm.selectedAnimalIds) {
          await addTreatment({
            animalId,
            treatmentType: t('health.collective_campaign'),
            medicationName: campaignForm.name.trim(),
            dosage: campaignForm.dosage,
            administeredDate: campaignForm.dateAdministered,
            withdrawalDays: parseInt(campaignForm.withdrawalDays.toString()) || undefined,
            notes: `Campagne collective | Rappel le ${rappelDateStr}`,
          });
        }
        fetchTreatments();
      }

      setIsCampaignModalOpen(false);
      resetCampaignForm();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (window.confirm(t('health.delete_campaign_confirm'))) {
      try {
        await removeCampaign(id);
        fetchTreatments();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const resetCampaignForm = () => {
    setCampaignForm({
      name: '',
      dosage: '2 ml',
      dateAdministered: new Date().toISOString().slice(0, 10),
      rappelDays: 30,
      withdrawalDays: 21,
      selectedAnimalIds: [] as string[],
      selectAll: true,
    });
  };

  const isWithdrawalActive = (dateStr: string, withdrawalDays?: number) => {
    if (!withdrawalDays || withdrawalDays <= 0) return false;
    const adminDate = new Date(dateStr).getTime();
    const expiry = adminDate + withdrawalDays * 24 * 60 * 60 * 1000;
    return new Date().getTime() < expiry;
  };

  const getDaysLeft = (targetDateStr: string) => {
    const target = new Date(targetDateStr).getTime();
    return Math.round((target - new Date().getTime()) / (1000 * 60 * 60 * 24));
  };

  const activeAnimals = animals.filter((a) => a.status === 'active');
  const activeWithdrawals = treatments.filter((t) =>
    isWithdrawalActive(t.administeredDate, t.withdrawalDays)
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slideUp">
        <div>
          <h2 className="text-2xl font-bold tracking-tight gradient-text flex items-center space-x-2 rtl:space-x-reverse">
            <Stethoscope className="w-5 h-5 text-indigo-500" />
            <span>{t('health.title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('health.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsCampaignModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t('health.launch_campaign')}</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/25 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('health.individual_care')}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 rtl:space-x-reverse border-b border-border/50 pb-2 text-xs animate-slideIn" style={{ animationDelay: '100ms' }}>
        <button
          onClick={() => setActiveTab('campaigns')}
          className={`px-4 py-2 rounded-xl font-medium transition-all cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse ${
            activeTab === 'campaigns'
              ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
              : 'text-muted-foreground hover:bg-accent/50'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t('health.collective_followup')} ({campaigns.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('individual')}
          className={`px-4 py-2 rounded-xl font-medium transition-all cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse ${
            activeTab === 'individual'
              ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
              : 'text-muted-foreground hover:bg-accent/50'
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>{t('health.individual_followup')} ({treatments.length})</span>
        </button>
      </div>

      {/* TAB 1: CAMPAGNES COLLECTIVES & CONTROLE DES RAPPELS */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6 animate-slideIn" style={{ animationDelay: '200ms' }}>
          {campaigns.length === 0 ? (
            <div className="bg-card border border-border/50 rounded-2xl p-12 text-center text-muted-foreground shadow-md">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-500" />
              <p className="font-semibold text-sm">{t('health.no_campaigns')}</p>
              <p className="text-xs mt-1">
                {t('health.no_campaigns_hint')}
              </p>
            </div>
          ) : (
            campaigns.map((camp, idx) => {
              const treatedAnimalIds = camp.treatedAnimalIds || [];
              const treatedCount = treatedAnimalIds.length;
              const totalActive = Math.max(1, activeAnimals.length);
              const percentage = Math.min(100, Math.round((treatedCount / totalActive) * 100));
              const isComplete = treatedCount >= totalActive;
              const daysToRappel = camp.rappelDate ? getDaysLeft(camp.rappelDate) : 999;
              const isRappelNear = daysToRappel <= 7;

              return (
                <div
                  key={camp.id}
                  className="bg-card border border-border/50 rounded-2xl p-5 shadow-md card-hover space-y-5 animate-slideIn"
                  style={{ animationDelay: `${300 + idx * 50}ms` }}
                >
                  {/* Campaign Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <h3 className="text-base font-bold text-foreground">{camp.name}</h3>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                            isComplete
                              ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          }`}
                        >
                          {isComplete ? t('health.flock_treated') : `${treatedCount}/${totalActive} ${t('health.treated')}`}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {t('health.administered_on')} <strong className="text-foreground">{camp.dateAdministered}</strong> | {t('health.dosage_label')} {camp.dosage}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <button
                        onClick={() => handleDeleteCampaign(camp.id)}
                        className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors cursor-pointer hover:scale-110"
                        title={t('health.delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Rappel Countdown Badge */}
                    <div
                      className={`flex items-center space-x-2 rtl:space-x-reverse p-3 rounded-xl border ${
                        isRappelNear
                          ? 'bg-red-500/10 border-red-500/30 text-red-500 animate-pulse'
                          : 'bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/20 text-foreground'
                      }`}
                    >
                      <BellRing className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div className="text-xs">
                        <span className="font-bold block">
                          {t('health.reminder_date_label')} {camp.rappelDate}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {daysToRappel <= 0
                            ? t('health.reminder_today')
                            : t('health.days_before_reminder', { days: daysToRappel })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar of Treated Animals */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{t('health.herd_progress', { treated: treatedCount, total: totalActive })}</span>
                      <span className="tabular-nums font-bold text-indigo-500">{percentage}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isComplete ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Detailed Checklist: Traité vs Non Traité */}
                  <div className="pt-3 border-t border-border">
                    <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">
                      {t('health.animal_control')}
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                      {activeAnimals.map((animal) => {
                        const treatedAnimalIds = camp.treatedAnimalIds || [];
                        const isTreated = treatedAnimalIds.includes(animal.id);

                        return (
                          <div
                            key={animal.id}
                            className={`p-2 rounded-lg border text-xs flex items-center justify-between transition-colors ${
                              isTreated
                                ? 'bg-success/5 border-success/30 text-foreground'
                                : 'bg-destructive/5 border-destructive/30 text-destructive'
                            }`}
                          >
                            <div className="truncate">
                              <span className="font-mono font-bold block truncate">
                                {animal.tagNumber}
                              </span>
                              <span className="text-[10px] text-muted-foreground block truncate">
                                {animal.name || (animal.sex === 'M' ? t('health.ram') : t('health.ewe'))}
                              </span>
                            </div>

                            {isTreated ? (
                              <CheckCircle2 className="w-4 h-4 text-success shrink-0 ms-1" />
                            ) : (
                              <XCircle className="w-4 h-4 text-destructive shrink-0 ms-1" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: SOINS INDIVIDUELS HISTORIQUE */}
      {activeTab === 'individual' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 border-b border-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t('health.individual_history')}
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3 text-start">{t('health.table_date')}</th>
                  <th className="px-4 py-3 text-start">{t('health.table_animal')}</th>
                  <th className="px-4 py-3 text-start">{t('health.table_medication')}</th>
                  <th className="px-4 py-3 text-start">{t('health.table_dosage')}</th>
                  <th className="px-4 py-3 text-start">{t('health.table_withdrawal')}</th>
                  <th className="px-4 py-3 text-start">{t('health.table_notes')}</th>
                  <th className="px-4 py-3 text-end">{t('health.table_cost')}</th>
                  <th className="px-4 py-3 text-center">{t('health.table_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {treatments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                      {t('health.no_treatments')}
                    </td>
                  </tr>
                ) : (
                  treatments.map((treatment) => {
                    const animal = animals.find((a) => a.id === treatment.animalId);
                    return (
                      <tr key={treatment.id} className="hover:bg-accent/40 transition-colors">
                        <td className="px-4 py-3 font-mono text-muted-foreground">{treatment.administeredDate}</td>
                        <td className="px-4 py-3 font-semibold text-foreground">
                          {animal?.tagNumber || `#${treatment.animalId}`}
                        </td>
                        <td className="px-4 py-3 font-bold text-foreground">{treatment.medicationName}</td>
                        <td className="px-4 py-3 text-muted-foreground">{treatment.dosage || '-'}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {(treatment.withdrawalDays || 0) > 0 ? `${treatment.withdrawalDays} ${t('health.days')}` : t('health.none')}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{treatment.notes || '-'}</td>
                        <td className="px-4 py-3 text-end font-semibold text-foreground tabular-nums">
                          {treatment.cost || 0} {t('common.currency')}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center space-x-1 rtl:space-x-reverse">
                            <button
                              onClick={() => handleDeleteTreatment(treatment.id)}
                              className="p-1 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                              title={t('health.delete')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: LANCER UNE CAMPAGNE COLLECTIVE */}
      {isCampaignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Users className="w-4 h-4 text-primary" />
                <span>{t('health.launch_campaign_title')}</span>
              </h3>
              <button
                onClick={() => {
                  setIsCampaignModalOpen(false);
                  resetCampaignForm();
                }}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('health.vaccine_name_label')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('health.medication_name_placeholder')}
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold"
                  value={campaignForm.name}
                  onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('health.campaign_date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={campaignForm.dateAdministered}
                    onChange={(e) => setCampaignForm({ ...campaignForm, dateAdministered: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('health.dosage_label_form')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('health.dosage_placeholder')}
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={campaignForm.dosage}
                    onChange={(e) => setCampaignForm({ ...campaignForm, dosage: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('health.reminder_after_days')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="21 / 30"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold tabular-nums"
                    value={campaignForm.rappelDays}
                    onChange={(e) => setCampaignForm({ ...campaignForm, rappelDays: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              {/* Animals Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    {t('health.animals_concerned', { selected: campaignForm.selectedAnimalIds.length, total: activeAnimals.length })}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (campaignForm.selectedAnimalIds.length === activeAnimals.length) {
                        setCampaignForm({ ...campaignForm, selectedAnimalIds: [] });
                      } else {
                        setCampaignForm({
                          ...campaignForm,
                          selectedAnimalIds: activeAnimals.map((a) => a.id),
                        });
                      }
                    }}
                    className="text-primary hover:underline text-[11px] font-semibold cursor-pointer"
                  >
                    {campaignForm.selectedAnimalIds.length === activeAnimals.length
                      ? t('health.deselect_all')
                      : t('health.select_all')}
                  </button>
                </div>

                <div className="max-h-36 overflow-y-auto border border-border rounded-lg p-2 space-y-1 bg-accent/20">
                  {activeAnimals.map((animal) => {
                    const isChecked = campaignForm.selectedAnimalIds.includes(animal.id);
                    return (
                      <label
                        key={animal.id}
                        className="flex items-center space-x-2 rtl:space-x-reverse text-xs hover:bg-accent/40 p-1 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setCampaignForm({
                                ...campaignForm,
                                selectedAnimalIds: [...campaignForm.selectedAnimalIds, animal.id],
                              });
                            } else {
                              setCampaignForm({
                                ...campaignForm,
                                selectedAnimalIds: campaignForm.selectedAnimalIds.filter((id) => id !== animal.id),
                              });
                            }
                          }}
                          className="rounded text-primary"
                        />
                        <span className="font-mono font-semibold">{animal.tagNumber}</span>
                        <span className="text-muted-foreground">({animal.name || (animal.sex === 'M' ? t('health.ram') : t('health.ewe'))})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCampaignModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t('health.create_campaign_button')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SOIN INDIVIDUEL (LIBRE) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Stethoscope className="w-4 h-4 text-primary" />
                <span>{t('health.individual_treatment_title')} {t('health.individual_treatment_subtitle')}</span>
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateIndividualTreatment} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">{t('health.treatment_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('health.select_animal')}
                </label>
                <select
                  required
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.animalId}
                  onChange={(e) => setFormData({ ...formData, animalId: e.target.value })}
                >
                  <option value="">{t('health.choose_sheep')}</option>
                  {animals.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.tagNumber} {a.name ? `(${a.name})` : ''} - {a.sex === 'M' ? t('health.ram') : t('health.ewe')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('health.medication_name_label')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('health.medication_name_placeholder')}
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold"
                  value={formData.medicationName}
                  onChange={(e) => setFormData({ ...formData, medicationName: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('health.disease_label')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('health.disease_placeholder')}
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.treatmentType}
                    onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('health.dosage_label_form')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('health.dosage_placeholder')}
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('health.treatment_date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.administeredDate}
                    onChange={(e) => setFormData({ ...formData, administeredDate: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('health.reminder_date_optional')}
                  </label>
                  <input
                    type="date"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.rappelDate}
                    onChange={(e) => setFormData({ ...formData, rappelDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:from-indigo-600 hover:to-purple-600 transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t('health.saving')}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t('health.save_treatment')}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
