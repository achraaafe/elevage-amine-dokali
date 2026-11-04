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
} from 'lucide-react';

interface CampaignItem {
  id: string;
  name: string;
  dateAdministered: string;
  rappelDate: string; // Date de rappel
  treatedAnimalIds: number[];
  dosage: string;
  withdrawalDays: number;
}

export const HealthView: React.FC = () => {
  const { t } = useTranslation();
  const [animals, setAnimals] = useState<any[]>([]);
  const [treatmentsList, setTreatmentsList] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'individual' | 'campaigns'>('campaigns');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Saved campaigns in local storage
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(() => {
    const saved = localStorage.getItem('sardi_health_campaigns');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'c1',
            name: 'Vaccin Entérotoxémie (Coglavax) - Automne',
            dateAdministered: '2026-10-15',
            rappelDate: '2026-11-15',
            treatedAnimalIds: [1, 2],
            dosage: '2 ml / sous-cutané',
            withdrawalDays: 21,
          },
        ];
  });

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
    selectedAnimalIds: [] as number[],
    selectAll: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    localStorage.setItem('sardi_health_campaigns', JSON.stringify(campaigns));
  }, [campaigns]);

  const loadData = async () => {
    try {
      if (window.api) {
        const [animalsRes, treatmentsRes] = await Promise.all([
          window.api.getAnimals(),
          window.api.getTreatments(),
        ]);

        if (animalsRes.success) {
          const loadedAnimals = animalsRes.data || [];
          setAnimals(loadedAnimals);
          // Default campaign targets all active animals
          setCampaignForm((prev) => ({
            ...prev,
            selectedAnimalIds: loadedAnimals.filter((a: any) => a.status === 'active').map((a: any) => a.id),
          }));
        }
        if (treatmentsRes.success) setTreatmentsList(treatmentsRes.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIndividualTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.animalId || !formData.medicationName.trim()) return;

    try {
      if (window.api) {
        const res = await window.api.createTreatment({
          animalId: parseInt(formData.animalId),
          treatmentType: formData.treatmentType.trim(),
          medicationName: formData.medicationName.trim(),
          dosage: formData.dosage.trim(),
          administeredDate: formData.administeredDate,
          withdrawalDays: parseInt(formData.withdrawalDays.toString()) || 0,
          vetName: formData.vetName.trim(),
          cost: parseFloat(formData.cost.toString()) || 0,
          notes: formData.notes.trim() + (formData.rappelDate ? ` | Rappel prévu le ${formData.rappelDate}` : ''),
        });

        if (res.success) {
          setIsModalOpen(false);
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
          loadData();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignForm.name.trim() || campaignForm.selectedAnimalIds.length === 0) return;

    const rappel = new Date(campaignForm.dateAdministered);
    rappel.setDate(rappel.getDate() + (parseInt(campaignForm.rappelDays.toString()) || 30));
    const rappelDateStr = rappel.toISOString().slice(0, 10);

    const newCampaign: CampaignItem = {
      id: `camp-${Date.now()}`,
      name: campaignForm.name.trim(),
      dateAdministered: campaignForm.dateAdministered,
      rappelDate: rappelDateStr,
      treatedAnimalIds: [...campaignForm.selectedAnimalIds],
      dosage: campaignForm.dosage,
      withdrawalDays: parseInt(campaignForm.withdrawalDays.toString()) || 0,
    };

    setCampaigns((prev) => [newCampaign, ...prev]);

    // Record individual treatments for each selected animal
    if (window.api) {
      for (const animalId of campaignForm.selectedAnimalIds) {
        await window.api.createTreatment({
          animalId,
          treatmentType: 'Campagne collective',
          medicationName: campaignForm.name.trim(),
          dosage: campaignForm.dosage,
          administeredDate: campaignForm.dateAdministered,
          withdrawalDays: parseInt(campaignForm.withdrawalDays.toString()) || 0,
          notes: `Campagne collective | Rappel le ${rappelDateStr}`,
        });
      }
      loadData();
    }

    setIsCampaignModalOpen(false);
  };

  const isWithdrawalActive = (dateStr: string, withdrawalDays: number) => {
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
  const activeWithdrawals = treatmentsList.filter((t) =>
    isWithdrawalActive(t.administeredDate, t.withdrawalDays)
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <Stethoscope className="w-5 h-5 text-info" />
            <span>Santé, Campagnes & Suivi des Rappels</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Écriture libre des médicaments, contrôle collectif du troupeau et alertes des dates de rappel
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsCampaignModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors shadow-xs cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>+ Lancer une campagne (Tout le troupeau)</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3.5 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-primary" />
            <span>+ Soin individuel</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 rtl:space-x-reverse border-b border-border pb-2 text-xs">
        <button
          onClick={() => setActiveTab('campaigns')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse ${
            activeTab === 'campaigns'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-accent'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Suivi collectif : "Wach dowezt l'7wala kamlin ?" ({campaigns.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('individual')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse ${
            activeTab === 'individual'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-accent'
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>Historique individuel ({treatmentsList.length})</span>
        </button>
      </div>

      {/* TAB 1: CAMPAGNES COLLECTIVES & CONTROLE DES RAPPELS */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          {campaigns.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground shadow-xs">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-30 text-primary" />
              <p className="font-semibold text-sm">Aucune campagne collective enregistrée</p>
              <p className="text-xs mt-1">
                Cliquez sur "Lancer une campagne" pour vacciner ou déparasiter tout votre cheptel et suivre les rappels.
              </p>
            </div>
          ) : (
            campaigns.map((camp) => {
              const treatedCount = camp.treatedAnimalIds.length;
              const totalActive = Math.max(1, activeAnimals.length);
              const percentage = Math.min(100, Math.round((treatedCount / totalActive) * 100));
              const isComplete = treatedCount >= totalActive;
              const daysToRappel = getDaysLeft(camp.rappelDate);
              const isRappelNear = daysToRappel <= 7;

              return (
                <div
                  key={camp.id}
                  className="bg-card border border-border rounded-xl p-5 shadow-xs space-y-5"
                >
                  {/* Campaign Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <h3 className="text-base font-bold text-foreground">{camp.name}</h3>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            isComplete
                              ? 'bg-success/15 text-success'
                              : 'bg-warning/15 text-warning'
                          }`}
                        >
                          {isComplete ? '100% Troupeau traité' : `${treatedCount}/${totalActive} traités`}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Administré le : <strong className="text-foreground">{camp.dateAdministered}</strong> | Dosage : {camp.dosage}
                      </p>
                    </div>

                    {/* Rappel Countdown Badge */}
                    <div
                      className={`flex items-center space-x-2 rtl:space-x-reverse p-3 rounded-xl border ${
                        isRappelNear
                          ? 'bg-destructive/10 border-destructive/30 text-destructive animate-pulse'
                          : 'bg-accent/40 border-border text-foreground'
                      }`}
                    >
                      <BellRing className="w-4 h-4 text-primary shrink-0" />
                      <div className="text-xs">
                        <span className="font-bold block">
                          Date du rappel : {camp.rappelDate}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {daysToRappel <= 0
                            ? '⚠️ Rappel à effectuer aujourd’hui !'
                            : `Reste ${daysToRappel} jours avant le rappel`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar of Treated Animals */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Progression du cheptel ({treatedCount} sur {totalActive} têtes)</span>
                      <span className="tabular-nums font-bold text-primary">{percentage}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isComplete ? 'bg-success' : 'bg-primary'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Detailed Checklist: Traité vs Non Traité */}
                  <div className="pt-3 border-t border-border">
                    <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">
                      Contrôle par animal (Wach dowezt l'7awli ?)
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                      {activeAnimals.map((animal) => {
                        const isTreated = camp.treatedAnimalIds.includes(animal.id);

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
                                {animal.name || (animal.sex === 'M' ? 'Bélier' : 'Brebis')}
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
              Historique individuel de tous les traitements
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3 text-start">Date</th>
                  <th className="px-4 py-3 text-start">Animal</th>
                  <th className="px-4 py-3 text-start">Médicament</th>
                  <th className="px-4 py-3 text-start">Dosage</th>
                  <th className="px-4 py-3 text-start">Délai d'attente</th>
                  <th className="px-4 py-3 text-start">Remarques / Rappel</th>
                  <th className="px-4 py-3 text-end">Coût</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {treatmentsList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                      Aucun soin individuel enregistré.
                    </td>
                  </tr>
                ) : (
                  treatmentsList.map((t) => {
                    const animal = animals.find((a) => a.id === t.animalId);
                    return (
                      <tr key={t.id} className="hover:bg-accent/40 transition-colors">
                        <td className="px-4 py-3 font-mono text-muted-foreground">{t.administeredDate}</td>
                        <td className="px-4 py-3 font-semibold text-foreground">
                          {animal?.tagNumber || `#${t.animalId}`}
                        </td>
                        <td className="px-4 py-3 font-bold text-foreground">{t.medicationName}</td>
                        <td className="px-4 py-3 text-muted-foreground">{t.dosage || '-'}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {t.withdrawalDays > 0 ? `${t.withdrawalDays} jours` : 'Aucun'}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{t.notes || '-'}</td>
                        <td className="px-4 py-3 text-end font-semibold text-foreground tabular-nums">
                          {t.cost || 0} MAD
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
                <span>Lancer une campagne de traitement collective</span>
              </h3>
              <button
                onClick={() => setIsCampaignModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Nom du vaccin ou médicament (Écrivez ce que vous voulez) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Coglavax, Ivermectine, Ivomec, Vitamine AD3E..."
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold"
                  value={campaignForm.name}
                  onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Date du jour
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
                    Dosage
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 2 ml"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={campaignForm.dosage}
                    onChange={(e) => setCampaignForm({ ...campaignForm, dosage: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Rappel après (jours) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Ex: 21 ou 30"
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
                    Animaux concernés ({campaignForm.selectedAnimalIds.length} / {activeAnimals.length} sélectionnés)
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
                      ? 'Désélectionner tout'
                      : 'Sélectionner tout le troupeau'}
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
                        <span className="text-muted-foreground">({animal.name || (animal.sex === 'M' ? 'Bélier' : 'Brebis')})</span>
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
                  <span>Enregistrer la campagne</span>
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
                <span>Soin individuel (Écriture libre)</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateIndividualTreatment} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Sélectionner l'animal *
                </label>
                <select
                  required
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.animalId}
                  onChange={(e) => setFormData({ ...formData, animalId: e.target.value })}
                >
                  <option value="">-- Choisir un mouton --</option>
                  {animals.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.tagNumber} {a.name ? `(${a.name})` : ''} - {a.sex === 'M' ? 'Bélier' : 'Brebis'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Nom du médicament ou soin *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Écrivez ce que vous voulez (ex: Pénicilline, Terramycine...)"
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold"
                  value={formData.medicationName}
                  onChange={(e) => setFormData({ ...formData, medicationName: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Motif / Maladie
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Toux, Boiterie, Diarrhée..."
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.treatmentType}
                    onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Dosage
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 5 ml intramusculaire"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Date du traitement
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
                    Date du rappel (optionnel)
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
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Enregistrer le soin</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
