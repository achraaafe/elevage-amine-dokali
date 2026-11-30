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
    <div className="space-y-6 animate-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
            <span style={{ color: 'var(--ac)' }}>
              <Stethoscope className="w-5 h-5" />
            </span>
            <span>{t('health.title')}</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('health.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsCampaignModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all hover:scale-105 cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
              color: 'var(--btx)',
              boxShadow: '0 6px 18px -6px var(--ac)',
            }}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t('health.launch_campaign')}</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all hover:scale-105 cursor-pointer"
            style={{
              background: 'var(--acs)',
              border: '1px solid var(--acs)',
              color: 'var(--ac)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('health.individual_care')}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 rtl:space-x-reverse pb-2 text-xs" style={{ borderBottom: '1px solid var(--line)' }}>
        <button
          onClick={() => setActiveTab('campaigns')}
          className="px-4 py-2 rounded-xl font-medium transition-all cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse"
          style={{
            background: activeTab === 'campaigns' ? 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))' : 'transparent',
            color: activeTab === 'campaigns' ? 'var(--btx)' : 'var(--mut)',
          }}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t('health.collective_followup')} ({campaigns.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('individual')}
          className="px-4 py-2 rounded-xl font-medium transition-all cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse"
          style={{
            background: activeTab === 'individual' ? 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))' : 'transparent',
            color: activeTab === 'individual' ? 'var(--btx)' : 'var(--mut)',
          }}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>{t('health.individual_followup')} ({treatments.length})</span>
        </button>
      </div>

      {/* TAB 1: CAMPAGNES COLLECTIVES & CONTROLE DES RAPPELS */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          {campaigns.length === 0 ? (
            <div 
              className="p-12 text-center rounded-2xl"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                boxShadow: 'var(--sh)',
                backdropFilter: 'blur(10px) saturate(150%)',
              }}
            >
              <Users className="w-10 h-10 mx-auto mb-2 opacity-30" style={{ color: 'var(--ac)' }} />
              <p className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{t('health.no_campaigns')}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--mut)' }}>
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
                  className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1 space-y-5"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    boxShadow: 'var(--sh)',
                    backdropFilter: 'blur(10px) saturate(150%)',
                  }}
                >
                  {/* Campaign Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <h3 className="text-base font-bold" style={{ color: 'var(--ink)' }}>{camp.name}</h3>
                        <span
                          className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                          style={{
                            background: isComplete ? 'var(--acs)' : 'rgba(245, 158, 11, 0.13)',
                            color: isComplete ? 'var(--ac)' : '#F59E0B',
                          }}
                        >
                          {isComplete ? t('health.flock_treated') : `${treatedCount}/${totalActive} ${t('health.treated')}`}
                        </span>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
                        {t('health.administered_on')} <strong style={{ color: 'var(--ink)' }}>{camp.dateAdministered}</strong> | {t('health.dosage_label')} {camp.dosage}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <button
                        onClick={() => handleDeleteCampaign(camp.id)}
                        className="p-1.5 transition-colors cursor-pointer hover:scale-110"
                        style={{ color: 'var(--mut)' }}
                        title={t('health.delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Rappel Countdown Badge */}
                    <div
                      className="flex items-center space-x-2 rtl:space-x-reverse p-3 rounded-xl border"
                      style={{
                        background: isRappelNear ? 'rgba(239, 68, 68, 0.13)' : 'var(--acs)',
                        borderColor: isRappelNear ? 'rgba(239, 68, 68, 0.2)' : 'var(--acs)',
                        color: isRappelNear ? '#EF4444' : 'var(--ink)',
                      }}
                    >
                      <BellRing className="w-4 h-4 shrink-0" style={{ color: isRappelNear ? '#EF4444' : 'var(--ac)' }} />
                      <div className="text-xs">
                        <span className="font-bold block">
                          {t('health.reminder_date_label')} {camp.rappelDate}
                        </span>
                        <span className="text-[11px]" style={{ color: 'var(--mut)' }}>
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
                      <span style={{ color: 'var(--ink)' }}>{t('health.herd_progress', { treated: treatedCount, total: totalActive })}</span>
                      <span className="tabular-nums font-bold" style={{ color: 'var(--ac)' }}>{percentage}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--s2)' }}>
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${percentage}%`,
                          background: isComplete ? 'linear-gradient(90deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))' : 'linear-gradient(90deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
                        }}
                      />
                    </div>
                  </div>

                  {/* Detailed Checklist: Traité vs Non Traité */}
                  <div className="pt-3" style={{ borderTop: '1px solid var(--line)' }}>
                    <h4 className="text-xs font-bold uppercase mb-2" style={{ color: 'var(--mut)' }}>
                      {t('health.animal_control')}
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                      {activeAnimals.map((animal) => {
                        const treatedAnimalIds = camp.treatedAnimalIds || [];
                        const isTreated = treatedAnimalIds.includes(animal.id);

                        return (
                          <div
                            key={animal.id}
                            className="p-2 rounded-lg border text-xs flex items-center justify-between transition-colors"
                            style={{
                              background: isTreated ? 'var(--acs)' : 'rgba(239, 68, 68, 0.05)',
                              borderColor: isTreated ? 'var(--acs)' : 'rgba(239, 68, 68, 0.2)',
                              color: isTreated ? 'var(--ink)' : '#EF4444',
                            }}
                          >
                            <div className="truncate">
                              <span className="font-mono font-bold block truncate">
                                {animal.tagNumber}
                              </span>
                              <span className="text-[10px] block truncate" style={{ color: 'var(--mut)' }}>
                                {animal.name || (animal.sex === 'M' ? t('health.ram') : t('health.ewe'))}
                              </span>
                            </div>

                            {isTreated ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 ms-1" style={{ color: 'var(--ac)' }} />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0 ms-1" style={{ color: '#EF4444' }} />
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
        <div 
          className="rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div className="p-4" style={{ borderBottom: '1px solid var(--line)' }}>
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--mut)' }}>
              {t('health.individual_history')}
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead style={{ background: 'var(--acs)', borderBottom: '1px solid var(--line)' }}>
                <tr>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_date')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_animal')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_medication')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_dosage')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_withdrawal')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_notes')}</th>
                  <th className="px-4 py-3 text-end font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_cost')}</th>
                  <th className="px-4 py-3 text-center font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('health.table_actions')}</th>
                </tr>
              </thead>
              <tbody style={{ borderBottom: '1px solid var(--line)' }}>
                {treatments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center" style={{ color: 'var(--mut)' }}>
                      {t('health.no_treatments')}
                    </td>
                  </tr>
                ) : (
                  treatments.map((treatment) => {
                    const animal = animals.find((a) => a.id === treatment.animalId);
                    return (
                      <tr key={treatment.id} className="transition-colors" style={{ borderBottom: '1px solid var(--line)' }}>
                        <td className="px-4 py-3 font-mono" style={{ color: 'var(--mut)' }}>{treatment.administeredDate}</td>
                        <td className="px-4 py-3 font-semibold" style={{ color: 'var(--ink)' }}>
                          {animal?.tagNumber || `#${treatment.animalId}`}
                        </td>
                        <td className="px-4 py-3 font-bold" style={{ color: 'var(--ink)' }}>{treatment.medicationName}</td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>{treatment.dosage || '-'}</td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>
                          {(treatment.withdrawalDays || 0) > 0 ? `${treatment.withdrawalDays} ${t('health.days')}` : t('health.none')}
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>{treatment.notes || '-'}</td>
                        <td className="px-4 py-3 text-end font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
                          {treatment.cost || 0} {t('common.currency')}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center space-x-1 rtl:space-x-reverse">
                            <button
                              onClick={() => handleDeleteTreatment(treatment.id)}
                              className="p-1 transition-colors cursor-pointer"
                              style={{ color: 'var(--mut)' }}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}>
          <div 
            className="w-full max-w-lg overflow-hidden transition-all duration-200"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              borderRadius: '1.125rem',
              boxShadow: 'var(--sh)',
            }}
          >
            <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--line)' }}>
              <h3 className="text-sm font-bold flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
                <span style={{ color: 'var(--ac)' }}>
                  <Users className="w-4 h-4" />
                </span>
                <span>{t('health.launch_campaign_title')}</span>
              </h3>
              <button
                onClick={() => {
                  setIsCampaignModalOpen(false);
                  resetCampaignForm();
                }}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('health.vaccine_name_label')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('health.medication_name_placeholder')}
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all font-bold"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={campaignForm.name}
                  onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('health.campaign_date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={campaignForm.dateAdministered}
                    onChange={(e) => setCampaignForm({ ...campaignForm, dateAdministered: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('health.dosage_label_form')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('health.dosage_placeholder')}
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={campaignForm.dosage}
                    onChange={(e) => setCampaignForm({ ...campaignForm, dosage: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('health.reminder_after_days')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="21 / 30"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all font-bold tabular-nums"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={campaignForm.rappelDays}
                    onChange={(e) => setCampaignForm({ ...campaignForm, rappelDays: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              {/* Animals Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-semibold uppercase" style={{ color: 'var(--mut)' }}>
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
                    className="text-[11px] font-semibold cursor-pointer"
                    style={{ color: 'var(--ac)' }}
                  >
                    {campaignForm.selectedAnimalIds.length === activeAnimals.length
                      ? t('health.deselect_all')
                      : t('health.select_all')}
                  </button>
                </div>

                <div className="max-h-36 overflow-y-auto rounded-lg p-2 space-y-1" style={{ border: '1px solid var(--line)', background: 'var(--s2)' }}>
                  {activeAnimals.map((animal) => {
                    const isChecked = campaignForm.selectedAnimalIds.includes(animal.id);
                    return (
                      <label
                        key={animal.id}
                        className="flex items-center space-x-2 rtl:space-x-reverse text-xs p-1 rounded cursor-pointer transition-colors"
                        style={{ color: 'var(--ink)' }}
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
                          className="rounded"
                          style={{ accentColor: 'var(--ac)' }}
                        />
                        <span className="font-mono font-semibold">{animal.tagNumber}</span>
                        <span style={{ color: 'var(--mut)' }}>({animal.name || (animal.sex === 'M' ? t('health.ram') : t('health.ewe'))})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setIsCampaignModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-all"
                  style={{
                    border: '1px solid var(--line)',
                    color: 'var(--mut)',
                    background: 'var(--s1)',
                  }}
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
                    color: 'var(--btx)',
                  }}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}>
          <div 
            className="w-full max-w-md overflow-hidden transition-all duration-200"
            style={{
              background: 'var(--s1)',
              border: '1px solid var(--line)',
              borderRadius: '1.125rem',
              boxShadow: 'var(--sh)',
            }}
          >
            <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--line)' }}>
              <h3 className="text-sm font-bold flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
                <span style={{ color: 'var(--ac)' }}>
                  <Stethoscope className="w-4 h-4" />
                </span>
                <span>{t('health.individual_treatment_title')} {t('health.individual_treatment_subtitle')}</span>
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateIndividualTreatment} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('health.treatment_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('health.select_animal')}
                </label>
                <select
                  required
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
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
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                  {t('health.medication_name_label')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('health.medication_name_placeholder')}
                  className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all font-bold"
                  style={{
                    background: 'var(--s1)',
                    border: '1px solid var(--line)',
                    borderRadius: '0.75rem',
                    padding: '0.5625rem 0.8125rem',
                    color: 'var(--ink)',
                  }}
                  value={formData.medicationName}
                  onChange={(e) => setFormData({ ...formData, medicationName: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('health.disease_label')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('health.disease_placeholder')}
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.treatmentType}
                    onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('health.dosage_label_form')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('health.dosage_placeholder')}
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('health.treatment_date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.administeredDate}
                    onChange={(e) => setFormData({ ...formData, administeredDate: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('health.reminder_date_optional')}
                  </label>
                  <input
                    type="date"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={formData.rappelDate}
                    onChange={(e) => setFormData({ ...formData, rappelDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-all"
                  style={{
                    border: '1px solid var(--line)',
                    color: 'var(--mut)',
                    background: 'var(--s1)',
                  }}
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
                    color: 'var(--btx)',
                    boxShadow: '0 6px 18px -6px var(--ac)',
                  }}
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 rounded-full animate-spin" style={{ borderColor: 'rgba(255, 255, 255, 0.3)', borderTopColor: '#fff' }} />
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
