import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  HeartHandshake,
  Baby,
  Calendar,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Check,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { SheepIcon } from '../../components/ui/SheepIcon';
import { AnimalSelect } from '../../components/AnimalSelect';
import { useAnimalsStore } from '../../store/useAnimalsStore';
import { useBreedingStore } from '../../store/useBreedingStore';

export const BreedingView: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'gestations' | 'breedings' | 'births'>('gestations');
  const { animals, fetchAnimals } = useAnimalsStore();
  const { breedings, gestations, births, fetchBreedings, fetchGestations, fetchBirths, addBreeding, addGestation, addBirth } = useBreedingStore();
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Modals
  const [isBreedingModalOpen, setIsBreedingModalOpen] = useState(false);
  const [isBirthModalOpen, setIsBirthModalOpen] = useState(false);

  // Form states
  const [breedingForm, setBreedingForm] = useState({
    ramId: '',
    eweId: '',
    breedingDate: new Date().toISOString().slice(0, 10),
    type: 'controlled', // 'natural', 'controlled'
    notes: '',
  });

  const [birthForm, setBirthForm] = useState({
    gestationId: '',
    eweId: '',
    ramId: '',
    birthDate: new Date().toISOString().slice(0, 10),
    totalLambs: 1,
    liveLambs: 1,
    stillbornLambs: 0,
    deliveryType: 'normal',
    notes: '',
    createLambs: true, // Auto-register lambs
    lamb1Tag: '',
    lamb1Sex: 'M',
    lamb1Weight: 4.2,
  });

  useEffect(() => {
    fetchAnimals();
    fetchBreedings();
    fetchGestations();
    fetchBirths();
    setLoading(false);
  }, []);

  const rams = animals.filter((a) => a.sex === 'M' && a.status === 'active');
  const ewes = animals.filter((a) => a.sex === 'F' && a.status === 'active');

  // Handle Recording a New Breeding (Saillie) + Auto-create Gestation (150 days)
  const handleCreateBreeding = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!breedingForm.ramId || !breedingForm.eweId) {
      setFormError(t('breeding.select_ram_ewe'));
      return;
    }

    setFormLoading(true);
    console.log('Tentative de création de saillie:', breedingForm);

    try {
      const success = await addBreeding({
        ramId: breedingForm.ramId,
        eweId: breedingForm.eweId,
        breedingDate: breedingForm.breedingDate,
        type: breedingForm.type,
        notes: breedingForm.notes,
      });

      console.log('Réponse de addBreeding:', success);

      if (success) {
        // Calculate expected due date (+150 days)
        const date = new Date(breedingForm.breedingDate);
        date.setDate(date.getDate() + 150);
        const expectedDueDate = date.toISOString().slice(0, 10);

        const gestationSuccess = await addGestation({
          eweId: breedingForm.eweId,
          confirmationDate: breedingForm.breedingDate,
          expectedDueDate,
          status: 'confirmed',
          notes: `${t('breeding.breeding_note')}${breedingForm.ramId}`,
        });

        console.log('Réponse de addGestation:', gestationSuccess);

        if (gestationSuccess) {
          setFormSuccess(true);
          setTimeout(() => {
            setIsBreedingModalOpen(false);
            setFormSuccess(false);
            setBreedingForm({
              ramId: '',
              eweId: '',
              breedingDate: new Date().toISOString().slice(0, 10),
              type: 'controlled',
              notes: '',
            });
            fetchBreedings();
            fetchGestations();
            fetchBirths();
          }, 1500);
        } else {
          setFormError(t('breeding.gestation_error'));
        }
      } else {
        setFormError(t('breeding.breeding_error'));
      }
    } catch (err: any) {
      console.error('Erreur lors de la création:', err);
      setFormError(err.message || t('breeding.unknown_error'));
    } finally {
      setFormLoading(false);
    }
  };

  // Handle Birth Declaration (Mise bas)
  const handleCreateBirth = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!birthForm.eweId) {
      setFormError(t('breeding.select_ewe'));
      return;
    }

    setFormLoading(true);
    console.log('Tentative de création de mise bas:', birthForm);

    try {
      const success = await addBirth({
        gestationId: birthForm.gestationId || undefined,
        eweId: birthForm.eweId,
        ramId: birthForm.ramId || undefined,
        birthDate: birthForm.birthDate,
        totalLambs: parseInt(birthForm.totalLambs.toString()),
        liveLambs: parseInt(birthForm.liveLambs.toString()),
        stillbornLambs: parseInt(birthForm.stillbornLambs.toString()),
        deliveryType: birthForm.deliveryType,
        notes: birthForm.notes,
      });

      console.log('Réponse de addBirth:', success);

      if (success) {
        setFormSuccess(true);
        setTimeout(() => {
          setIsBirthModalOpen(false);
          setFormSuccess(false);
          setBirthForm({
            gestationId: '',
            eweId: '',
            ramId: '',
            birthDate: new Date().toISOString().slice(0, 10),
            totalLambs: 1,
            liveLambs: 1,
            stillbornLambs: 0,
            deliveryType: 'normal',
            notes: '',
            createLambs: true,
            lamb1Tag: '',
            lamb1Sex: 'M',
            lamb1Weight: 4.2,
          });
          fetchBreedings();
          fetchGestations();
          fetchBirths();
        }, 1500);
      } else {
        setFormError(t('breeding.birth_error'));
      }
    } catch (err: any) {
      console.error('Erreur lors de la création:', err);
      setFormError(err.message || t('breeding.unknown_error'));
    } finally {
      setFormLoading(false);
    }
  };

  // Calculate days remaining until due date
  const getGestationProgress = (confirmationDateStr: string, dueDateStr: string) => {
    const start = new Date(confirmationDateStr).getTime();
    const end = new Date(dueDateStr).getTime();
    const now = new Date().getTime();

    const totalDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    const elapsedDays = Math.max(0, Math.round((now - start) / (1000 * 60 * 60 * 24)));
    const daysLeft = Math.round((end - now) / (1000 * 60 * 60 * 24));
    const percentage = Math.min(100, Math.max(0, Math.round((elapsedDays / totalDays) * 100)));

    return { daysLeft, percentage, totalDays, elapsedDays };
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center space-x-2 rtl:space-x-reverse">
            <HeartHandshake className="w-5 h-5 text-primary" />
            <span>{t('breeding.title')}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('breeding.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            onClick={() => setIsBreedingModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('breeding.register_breeding')}</span>
          </button>
          <button
            onClick={() => setIsBirthModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Baby className="w-3.5 h-3.5 text-warning" />
            <span>{t('breeding.declare_birth')}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 rtl:space-x-reverse border-b border-border pb-2 text-xs">
        <button
          onClick={() => setActiveTab('gestations')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse ${
            activeTab === 'gestations'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-accent'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{t('breeding.tab_gestations')} ({gestations.filter((g) => g.status === 'confirmed').length})</span>
        </button>
        <button
          onClick={() => setActiveTab('breedings')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse ${
            activeTab === 'breedings'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-accent'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>{t('breeding.tab_breedings')} ({breedings.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('births')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse ${
            activeTab === 'births'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-accent'
          }`}
        >
          <Baby className="w-3.5 h-3.5" />
          <span>{t('breeding.tab_births_lambing')} ({births.length})</span>
        </button>
      </div>

      {/* TAB 1: GESTATIONS EN COURS */}
      {activeTab === 'gestations' && (
        <div className="space-y-4">
          {gestations.filter((g) => g.status === 'confirmed').length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground shadow-xs">
              <Clock className="w-10 h-10 mx-auto mb-2 opacity-30 text-warning" />
              <p className="font-semibold text-sm">{t('breeding.no_gestations')}</p>
              <p className="text-xs mt-1">
                {t('breeding.no_gestations_hint')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gestations
                .filter((g) => g.status === 'confirmed')
                .map((gestation) => {
                  const ewe = animals.find((a) => a.id === gestation.eweId);
                  const progress = getGestationProgress(gestation.confirmationDate, gestation.expectedDueDate);
                  const isUrgent = progress.daysLeft <= 10;

                  return (
                    <div
                      key={gestation.id}
                      className="bg-card border border-border rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-1.5 rtl:space-x-reverse">
                            <span className="text-xs font-bold text-foreground">{t('breeding.ewe_label')}</span>
                            <span className="font-mono text-xs font-semibold text-primary">
                              {ewe?.tagNumber || `#${gestation.eweId}`}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {ewe?.name ? `"${ewe.name}"` : t('breeding.pure_sardi')}
                          </p>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isUrgent
                              ? 'bg-destructive/15 text-destructive animate-pulse'
                              : 'bg-warning/15 text-warning'
                          }`}
                        >
                          {progress.daysLeft <= 0
                            ? t('breeding.imminent')
                            : t('breeding.days_left', { days: progress.daysLeft })}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>{t('breeding.days_elapsed', { days: progress.elapsedDays })}</span>
                          <span className="font-bold tabular-nums">{progress.percentage}%</span>
                        </div>
                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isUrgent ? 'bg-destructive' : 'bg-warning'
                            }`}
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center space-x-1 rtl:space-x-reverse">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{t('breeding.expected_on')} <strong className="text-foreground">{gestation.expectedDueDate}</strong></span>
                        </span>

                        <button
                          onClick={() => {
                            setBirthForm({
                              ...birthForm,
                              gestationId: gestation.id.toString(),
                              eweId: gestation.eweId.toString(),
                              ramId: '',
                              birthDate: new Date().toISOString().slice(0, 10),
                            });
                            setIsBirthModalOpen(true);
                          }}
                          className="text-primary hover:underline font-semibold cursor-pointer text-[11px]"
                        >
                          {t('breeding.declare_lambing')}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HISTORIQUE DES SAILLIES */}
      {activeTab === 'breedings' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3 text-start">{t('breeding.breeding_date_col')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.ram_father')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.ewe_mother')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.mating_type')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.remarks')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {breedings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                      {t('breeding.no_breedings')}
                    </td>
                  </tr>
                ) : (
                  breedings.map((b) => {
                    const ram = animals.find((a) => a.id === b.ramId);
                    const ewe = animals.find((a) => a.id === b.eweId);
                    return (
                      <tr key={b.id} className="hover:bg-accent/40 transition-colors">
                        <td className="px-4 py-3 font-mono text-muted-foreground">{b.breedingDate}</td>
                        <td className="px-4 py-3 font-semibold text-foreground flex items-center space-x-1.5 rtl:space-x-reverse">
                          <Shield className="w-3.5 h-3.5 text-primary" />
                          <span>{ram?.tagNumber || `#${b.ramId}`}</span>
                          {ram?.name && <span className="text-muted-foreground font-normal">({ram.name})</span>}
                        </td>
                        <td className="px-4 py-3 font-semibold text-foreground">
                          <span>{ewe?.tagNumber || `#${b.eweId}`}</span>
                          {ewe?.name && <span className="text-muted-foreground font-normal">({ewe.name})</span>}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {b.type === 'controlled' ? t('breeding.controlled_mating') : t('breeding.natural_mating')}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{b.notes || '-'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MISES BAS & AGNELAGES */}
      {activeTab === 'births' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3 text-start">{t('breeding.birth_date_col')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.mother_ewe')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.presumed_father')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.live_lambs_col')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.stillborn_col')}</th>
                  <th className="px-4 py-3 text-start">{t('breeding.birth_type_col')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {births.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                      {t('breeding.no_births')}
                    </td>
                  </tr>
                ) : (
                  births.map((birth) => {
                    const ewe = animals.find((a) => a.id === birth.eweId);
                    const ram = animals.find((a) => a.id === birth.ramId);
                    return (
                      <tr key={birth.id} className="hover:bg-accent/40 transition-colors">
                        <td className="px-4 py-3 font-mono text-muted-foreground">{birth.birthDate}</td>
                        <td className="px-4 py-3 font-bold text-foreground">
                          {ewe?.tagNumber || `#${birth.eweId}`}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {ram ? ram.tagNumber : t('breeding.father_not_specified')}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success">
                            {t('breeding.lambs_alive', { count: birth.liveLambs })}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {birth.stillbornLambs > 0 ? (
                            <span className="text-destructive font-bold">{birth.stillbornLambs}</span>
                          ) : (
                            '0'
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {birth.deliveryType === 'normal' ? t('breeding.normal_delivery') : t('breeding.assisted_delivery')}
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

      {/* MODAL: NOUVELLE SAILLIE */}
      {isBreedingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <HeartHandshake className="w-4 h-4 text-primary" />
                <span>{t('breeding.register_mating_title')}</span>
              </h3>
              <button
                onClick={() => setIsBreedingModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBreeding} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">{t('breeding.mating_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('breeding.ram_sardi_label')}
                </label>
                <AnimalSelect
                  value={breedingForm.ramId}
                  onChange={(value) => setBreedingForm({ ...breedingForm, ramId: value })}
                  sexFilter="M"
                  placeholder={t('breeding.select_ram_placeholder')}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  {t('breeding.ewe_mated_label')}
                </label>
                <AnimalSelect
                  value={breedingForm.eweId}
                  onChange={(value) => setBreedingForm({ ...breedingForm, eweId: value })}
                  sexFilter="F"
                  placeholder={t('breeding.select_ewe_placeholder')}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('breeding.mating_date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={breedingForm.breedingDate}
                    onChange={(e) => setBreedingForm({ ...breedingForm, breedingDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('breeding.mode_label')}
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={breedingForm.type}
                    onChange={(e) => setBreedingForm({ ...breedingForm, type: e.target.value })}
                  >
                    <option value="controlled">{t('breeding.controlled_hand')}</option>
                    <option value="natural">{t('breeding.free_mating')}</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg text-xs text-muted-foreground">
                {t('breeding.auto_calculation')}
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsBreedingModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-xl text-xs font-medium hover:from-indigo-600 hover:to-purple-600 transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t('common.saving')}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t('breeding.confirm_mating')}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DÉCLARATION DE NAISSANCE / AGNELAGE */}
      {isBirthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
                <Baby className="w-4 h-4 text-warning" />
                <span>{t('breeding.lambing_declaration_title')}</span>
              </h3>
              <button
                onClick={() => setIsBirthModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBirth} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-500">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-emerald-500">{t('breeding.lambing_success')}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('breeding.mother_ewe_label')}
                  </label>
                  <AnimalSelect
                    value={birthForm.eweId}
                    onChange={(value) => setBirthForm({ ...birthForm, eweId: value })}
                    sexFilter="F"
                    placeholder={t('breeding.select_mother_placeholder')}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('breeding.father_ram_label')}
                  </label>
                  <AnimalSelect
                    value={birthForm.ramId}
                    onChange={(value) => setBirthForm({ ...birthForm, ramId: value })}
                    sexFilter="M"
                    placeholder={t('breeding.father_not_specified_placeholder')}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('breeding.lambing_date_label')}
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={birthForm.birthDate}
                    onChange={(e) => setBirthForm({ ...birthForm, birthDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('breeding.live_lambs_label')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="4"
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-bold tabular-nums"
                    value={birthForm.liveLambs}
                    onChange={(e) =>
                      setBirthForm({
                        ...birthForm,
                        liveLambs: parseInt(e.target.value) || 0,
                        totalLambs: (parseInt(e.target.value) || 0) + birthForm.stillbornLambs,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    {t('breeding.stillborn_label')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="4"
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary tabular-nums"
                    value={birthForm.stillbornLambs}
                    onChange={(e) =>
                      setBirthForm({
                        ...birthForm,
                        stillbornLambs: parseInt(e.target.value) || 0,
                        totalLambs: birthForm.liveLambs + (parseInt(e.target.value) || 0),
                      })
                    }
                  />
                </div>
              </div>

              {/* Lamb Registration option */}
              {birthForm.liveLambs > 0 && (
                <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg space-y-3">
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <input
                      type="checkbox"
                      id="createLambs"
                      checked={birthForm.createLambs}
                      onChange={(e) => setBirthForm({ ...birthForm, createLambs: e.target.checked })}
                      className="rounded text-primary"
                    />
                    <label htmlFor="createLambs" className="text-xs font-semibold text-foreground cursor-pointer">
                      {t('breeding.register_first_lamb')}
                    </label>
                  </div>

                  {birthForm.createLambs && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div>
                        <label className="block text-[10px] text-muted-foreground uppercase">{t('breeding.tag_label')}</label>
                        <input
                          type="text"
                          placeholder={t('breeding.tag_placeholder')}
                          className="w-full bg-background border border-border rounded px-2 py-1 text-xs"
                          value={birthForm.lamb1Tag}
                          onChange={(e) => setBirthForm({ ...birthForm, lamb1Tag: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground uppercase">{t('breeding.sex_label')}</label>
                        <select
                          className="w-full bg-background border border-border rounded px-2 py-1 text-xs"
                          value={birthForm.lamb1Sex}
                          onChange={(e) => setBirthForm({ ...birthForm, lamb1Sex: e.target.value })}
                        >
                          <option value="M">{t('breeding.male_lamb')}</option>
                          <option value="F">{t('breeding.female_lamb')}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground uppercase">{t('breeding.weight_label')}</label>
                        <input
                          type="number"
                          step="0.1"
                          className="w-full bg-background border border-border rounded px-2 py-1 text-xs"
                          value={birthForm.lamb1Weight}
                          onChange={(e) =>
                            setBirthForm({ ...birthForm, lamb1Weight: parseFloat(e.target.value) || 4 })
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsBirthModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-xl text-xs font-medium hover:from-indigo-600 hover:to-purple-600 transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t('common.saving')}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t('breeding.validate_lambing')}</span>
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