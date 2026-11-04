import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Stethoscope,
  ShieldAlert,
  Plus,
  Calendar,
  X,
  Check,
  Clock,
  UserCheck,
  AlertTriangle,
  Pill,
} from 'lucide-react';

export const HealthView: React.FC = () => {
  const { t } = useTranslation();
  const [animals, setAnimals] = useState<any[]>([]);
  const [treatmentsList, setTreatmentsList] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    animalId: '',
    treatmentType: 'vaccination', // 'vaccination', 'deworming', 'antibiotic', 'hoof_trimming', 'other'
    medicationName: 'Coglavax (Entérotoxémie)',
    dosage: '2 ml / sous-cutané',
    administeredDate: new Date().toISOString().slice(0, 10),
    withdrawalDays: 28,
    vetName: 'Dr. Vétérinaire Chaouia',
    cost: 15,
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (window.api) {
        const [animalsRes, treatmentsRes] = await Promise.all([
          window.api.getAnimals(),
          window.api.getTreatments(),
        ]);

        if (animalsRes.success) setAnimals(animalsRes.data || []);
        if (treatmentsRes.success) setTreatmentsList(treatmentsRes.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.animalId || !formData.medicationName) return;

    try {
      if (window.api) {
        const res = await window.api.createTreatment({
          animalId: parseInt(formData.animalId),
          treatmentType: formData.treatmentType,
          medicationName: formData.medicationName,
          dosage: formData.dosage,
          administeredDate: formData.administeredDate,
          withdrawalDays: parseInt(formData.withdrawalDays.toString()) || 0,
          vetName: formData.vetName,
          cost: parseFloat(formData.cost.toString()) || 0,
          notes: formData.notes,
        });

        if (res.success) {
          setIsModalOpen(false);
          setFormData({
            animalId: '',
            treatmentType: 'vaccination',
            medicationName: 'Coglavax (Entérotoxémie)',
            dosage: '2 ml / sous-cutané',
            administeredDate: new Date().toISOString().slice(0, 10),
            withdrawalDays: 28,
            vetName: 'Dr. Vétérinaire Chaouia',
            cost: 15,
            notes: '',
          });
          loadData();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Check if withdrawal period is active
  const isWithdrawalActive = (dateStr: string, withdrawalDays: number) => {
    if (!withdrawalDays || withdrawalDays <= 0) return false;
    const adminDate = new Date(dateStr).getTime();
    const expiry = adminDate + withdrawalDays * 24 * 60 * 60 * 1000;
    return new Date().getTime() < expiry;
  };

  const getDaysLeftWithdrawal = (dateStr: string, withdrawalDays: number) => {
    const adminDate = new Date(dateStr).getTime();
    const expiry = adminDate + withdrawalDays * 24 * 60 * 60 * 1000;
    return Math.max(0, Math.ceil((expiry - new Date().getTime()) / (1000 * 60 * 60 * 24)));
  };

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
            <span>Carnet Sanitaire & Soins Vétérinaires</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Traçabilité des vaccins, déparasitages, médicaments et respect strict des délais d'attente (viande)
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un traitement</span>
        </button>
      </div>

      {/* Safety Alert Banner if withdrawal active */}
      {activeWithdrawals.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-start space-x-3 rtl:space-x-reverse">
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-destructive">
              Attention Sanitaire : {activeWithdrawals.length} animal(aux) sous délai d'attente médicamenteux actif !
            </p>
            <p className="text-muted-foreground mt-0.5">
              Ces animaux ne doivent pas être vendus ni abattus pour la consommation humaine avant la fin du délai de sécurité légal.
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Traitements administrés</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {treatmentsList.length}
              </span>
              <span className="text-xs text-muted-foreground">actes</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-info/10 text-info">
            <Stethoscope className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Animaux sous délai d'attente</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span
                className={`text-2xl font-bold tracking-tight tabular-nums ${
                  activeWithdrawals.length > 0 ? 'text-destructive' : 'text-success'
                }`}
              >
                {activeWithdrawals.length}
              </span>
              <span className="text-xs text-muted-foreground">tête(s)</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-destructive/10 text-destructive">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Statut Sanitaire Global</p>
            <div className="flex items-baseline space-x-1.5 rtl:space-x-reverse mt-2">
              <span className="text-lg font-bold tracking-tight text-success">
                Optimal
              </span>
              <span className="text-xs text-muted-foreground">Ferme protégée</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-success/10 text-success">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Treatments Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Historique des soins et interventions sanitaires
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 text-start">Date</th>
                <th className="px-4 py-3 text-start">Animal</th>
                <th className="px-4 py-3 text-start">Type de soin</th>
                <th className="px-4 py-3 text-start">Médicament & Dosage</th>
                <th className="px-4 py-3 text-start">Délai d'attente (Viande)</th>
                <th className="px-4 py-3 text-start">Vétérinaire</th>
                <th className="px-4 py-3 text-end">Coût (MAD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {treatmentsList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    <Stethoscope className="w-8 h-8 mx-auto mb-2 opacity-30 text-info" />
                    <p className="font-semibold">Aucun soin ou traitement enregistré</p>
                    <p className="text-[11px] mt-1">
                      Enregistrez les vaccins et déparasitages pour maintenir le carnet sanitaire conforme.
                    </p>
                  </td>
                </tr>
              ) : (
                treatmentsList.map((t) => {
                  const animal = animals.find((a) => a.id === t.animalId);
                  const isWithdrawing = isWithdrawalActive(t.administeredDate, t.withdrawalDays);
                  const daysLeft = getDaysLeftWithdrawal(t.administeredDate, t.withdrawalDays);

                  return (
                    <tr key={t.id} className="hover:bg-accent/40 transition-colors">
                      <td className="px-4 py-3 font-mono text-muted-foreground">{t.administeredDate}</td>
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {animal?.tagNumber || `#${t.animalId}`}
                        {animal?.name && <span className="text-muted-foreground font-normal ms-1">({animal.name})</span>}
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground">
                        <span className="capitalize">{t.treatmentType}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{t.medicationName}</div>
                        {t.dosage && <div className="text-[10px] text-muted-foreground">{t.dosage}</div>}
                      </td>
                      <td className="px-4 py-3">
                        {t.withdrawalDays > 0 ? (
                          isWithdrawing ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-destructive/15 text-destructive animate-pulse">
                              Bloqué vente : reste {daysLeft}j
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-success/15 text-success">
                              Délai terminé ({t.withdrawalDays}j)
                            </span>
                          )
                        ) : (
                          <span className="text-muted-foreground">Aucun délai</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{t.vetName || '-'}</td>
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

      {/* MODAL: AJOUTER UN TRAITEMENT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Stethoscope className="w-4 h-4 text-primary" />
                <span>Enregistrer une intervention sanitaire</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTreatment} className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Animal traité *
                  </label>
                  <select
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.animalId}
                    onChange={(e) => setFormData({ ...formData, animalId: e.target.value })}
                  >
                    <option value="">-- Choisir l'animal --</option>
                    {animals.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.tagNumber} {a.name ? `(${a.name})` : ''} - {a.sex === 'M' ? 'Bélier' : 'Brebis'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Type d'intervention
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.treatmentType}
                    onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value })}
                  >
                    <option value="vaccination">Vaccination (Entérotoxémie, Clavelée...)</option>
                    <option value="deworming">Déparasitage interne / externe</option>
                    <option value="antibiotic">Antibiothérapie (Infection...)</option>
                    <option value="hoof_trimming">Parage des onglons (Sabots)</option>
                    <option value="other">Autre soin vétérinaire</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Nom du médicament *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Coglavax, Ivermectine..."
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.medicationName}
                    onChange={(e) => setFormData({ ...formData, medicationName: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Dosage & Voie
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 2 ml sous-cutané"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Date d'administration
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
                    Délai d'attente (jours)
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                    value={formData.withdrawalDays}
                    onChange={(e) => setFormData({ ...formData, withdrawalDays: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Coût du soin (MAD)
                  </label>
                  <input
                    type="number"
                    step="5"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Vétérinaire responsable
                </label>
                <input
                  type="text"
                  placeholder="Ex: Dr. Benali (Settat)"
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={formData.vetName}
                  onChange={(e) => setFormData({ ...formData, vetName: e.target.value })}
                />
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
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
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
