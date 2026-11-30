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
    <div className="space-y-6 animate-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
            <span style={{ color: 'var(--ac)' }}>
              <HeartHandshake className="w-5 h-5" />
            </span>
            <span>{t('breeding.title')}</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
            {t('breeding.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            onClick={() => setIsBreedingModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
              color: 'var(--btx)',
              boxShadow: '0 6px 18px -6px var(--ac)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('breeding.register_breeding')}</span>
          </button>
          <button
            onClick={() => setIsBirthModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            style={{
              background: 'var(--s2)',
              border: '1px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            <Baby className="w-3.5 h-3.5" style={{ color: 'var(--ac)' }} />
            <span>{t('breeding.declare_birth')}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 rtl:space-x-reverse pb-2 text-xs" style={{ borderBottom: '1px solid var(--line)' }}>
        <button
          onClick={() => setActiveTab('gestations')}
          className="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse"
          style={{
            background: activeTab === 'gestations' ? 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))' : 'transparent',
            color: activeTab === 'gestations' ? 'var(--btx)' : 'var(--mut)',
          }}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{t('breeding.tab_gestations')} ({gestations.filter((g) => g.status === 'confirmed').length})</span>
        </button>
        <button
          onClick={() => setActiveTab('breedings')}
          className="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse"
          style={{
            background: activeTab === 'breedings' ? 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))' : 'transparent',
            color: activeTab === 'breedings' ? 'var(--btx)' : 'var(--mut)',
          }}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>{t('breeding.tab_breedings')} ({breedings.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('births')}
          className="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-1.5 rtl:space-x-reverse"
          style={{
            background: activeTab === 'births' ? 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))' : 'transparent',
            color: activeTab === 'births' ? 'var(--btx)' : 'var(--mut)',
          }}
        >
          <Baby className="w-3.5 h-3.5" />
          <span>{t('breeding.tab_births_lambing')} ({births.length})</span>
        </button>
      </div>

      {/* TAB 1: GESTATIONS EN COURS */}
      {activeTab === 'gestations' && (
        <div className="space-y-4">
          {gestations.filter((g) => g.status === 'confirmed').length === 0 ? (
            <div 
              className="p-12 text-center rounded-xl"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                boxShadow: 'var(--sh)',
                backdropFilter: 'blur(10px) saturate(150%)',
              }}
            >
              <Clock className="w-10 h-10 mx-auto mb-2 opacity-30" style={{ color: 'var(--ac)' }} />
              <p className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{t('breeding.no_gestations')}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--mut)' }}>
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
                      className="p-5 rounded-xl flex flex-col justify-between space-y-4 transition-all duration-200 hover:-translate-y-1"
                      style={{
                        background: 'var(--s1)',
                        border: '1px solid var(--line)',
                        boxShadow: 'var(--sh)',
                        backdropFilter: 'blur(10px) saturate(150%)',
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-1.5 rtl:space-x-reverse">
                            <span className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{t('breeding.ewe_label')}</span>
                            <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                              {ewe?.tagNumber || `#${gestation.eweId}`}
                            </span>
                          </div>
                          <p className="text-[11px] mt-0.5" style={{ color: 'var(--mut)' }}>
                            {ewe?.name ? `"${ewe.name}"` : t('breeding.pure_sardi')}
                          </p>
                        </div>

                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: isUrgent ? 'rgba(239, 68, 68, 0.13)' : 'rgba(245, 158, 11, 0.13)',
                            color: isUrgent ? '#EF4444' : '#F59E0B',
                          }}
                        >
                          {progress.daysLeft <= 0
                            ? t('breeding.imminent')
                            : t('breeding.days_left', { days: progress.daysLeft })}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]" style={{ color: 'var(--mut)' }}>
                          <span>{t('breeding.days_elapsed', { days: progress.elapsedDays })}</span>
                          <span className="font-bold tabular-nums" style={{ color: 'var(--ac)' }}>{progress.percentage}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--s2)' }}>
                          <div
                            className="h-full transition-all duration-300"
                            style={{
                              width: `${progress.percentage}%`,
                              background: isUrgent ? '#EF4444' : 'linear-gradient(90deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
                            }}
                          />
                        </div>
                      </div>

                      <div className="pt-3 flex items-center justify-between text-xs" style={{ borderTop: '1px solid var(--line)', color: 'var(--mut)' }}>
                        <span className="flex items-center space-x-1 rtl:space-x-reverse">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{t('breeding.expected_on')} <strong style={{ color: 'var(--ink)' }}>{gestation.expectedDueDate}</strong></span>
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
                          className="font-semibold cursor-pointer text-[11px]"
                          style={{ color: 'var(--ac)' }}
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
        <div 
          className="rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead style={{ background: 'var(--acs)', borderBottom: '1px solid var(--line)' }}>
                <tr>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.breeding_date_col')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.ram_father')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.ewe_mother')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.mating_type')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.remarks')}</th>
                </tr>
              </thead>
              <tbody style={{ borderBottom: '1px solid var(--line)' }}>
                {breedings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center" style={{ color: 'var(--mut)' }}>
                      {t('breeding.no_breedings')}
                    </td>
                  </tr>
                ) : (
                  breedings.map((b) => {
                    const ram = animals.find((a) => a.id === b.ramId);
                    const ewe = animals.find((a) => a.id === b.eweId);
                    return (
                      <tr key={b.id} className="transition-colors" style={{ borderBottom: '1px solid var(--line)' }}>
                        <td className="px-4 py-3 font-mono" style={{ color: 'var(--mut)' }}>{b.breedingDate}</td>
                        <td className="px-4 py-3 font-semibold flex items-center space-x-1.5 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
                          <Shield className="w-3.5 h-3.5" style={{ color: 'var(--ac)' }} />
                          <span>{ram?.tagNumber || `#${b.ramId}`}</span>
                          {ram?.name && <span style={{ color: 'var(--mut)', fontWeight: 'normal' }}>({ram.name})</span>}
                        </td>
                        <td className="px-4 py-3 font-semibold" style={{ color: 'var(--ink)' }}>
                          <span>{ewe?.tagNumber || `#${b.eweId}`}</span>
                          {ewe?.name && <span style={{ color: 'var(--mut)', fontWeight: 'normal' }}>({ewe.name})</span>}
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>
                          {b.type === 'controlled' ? t('breeding.controlled_mating') : t('breeding.natural_mating')}
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>{b.notes || '-'}</td>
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
        <div 
          className="rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1"
          style={{
            background: 'var(--s1)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--sh)',
            backdropFilter: 'blur(10px) saturate(150%)',
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead style={{ background: 'var(--acs)', borderBottom: '1px solid var(--line)' }}>
                <tr>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.birth_date_col')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.mother_ewe')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.presumed_father')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.live_lambs_col')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.stillborn_col')}</th>
                  <th className="px-4 py-3 text-start font-semibold uppercase tracking-wider" style={{ color: 'var(--mut)', fontSize: '11px' }}>{t('breeding.birth_type_col')}</th>
                </tr>
              </thead>
              <tbody style={{ borderBottom: '1px solid var(--line)' }}>
                {births.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center" style={{ color: 'var(--mut)' }}>
                      {t('breeding.no_births')}
                    </td>
                  </tr>
                ) : (
                  births.map((birth) => {
                    const ewe = animals.find((a) => a.id === birth.eweId);
                    const ram = animals.find((a) => a.id === birth.ramId);
                    return (
                      <tr key={birth.id} className="transition-colors" style={{ borderBottom: '1px solid var(--line)' }}>
                        <td className="px-4 py-3 font-mono" style={{ color: 'var(--mut)' }}>{birth.birthDate}</td>
                        <td className="px-4 py-3 font-bold" style={{ color: 'var(--ink)' }}>
                          {ewe?.tagNumber || `#${birth.eweId}`}
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>
                          {ram ? ram.tagNumber : t('breeding.father_not_specified')}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: 'var(--acs)', color: 'var(--ac)' }}>
                            {t('breeding.lambs_alive', { count: birth.liveLambs })}
                          </span>
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>
                          {birth.stillbornLambs > 0 ? (
                            <span className="font-bold" style={{ color: '#EF4444' }}>{birth.stillbornLambs}</span>
                          ) : (
                            '0'
                          )}
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--mut)' }}>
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
                  <HeartHandshake className="w-4 h-4" />
                </span>
                <span>{t('breeding.register_mating_title')}</span>
              </h3>
              <button
                onClick={() => setIsBreedingModalOpen(false)}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBreeding} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('breeding.mating_success')}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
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
                <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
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
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('breeding.mating_date_label')}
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
                    value={breedingForm.breedingDate}
                    onChange={(e) => setBreedingForm({ ...breedingForm, breedingDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('breeding.mode_label')}
                  </label>
                  <select
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
                    value={breedingForm.type}
                    onChange={(e) => setBreedingForm({ ...breedingForm, type: e.target.value })}
                  >
                    <option value="controlled">{t('breeding.controlled_hand')}</option>
                    <option value="natural">{t('breeding.free_mating')}</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-lg text-xs" style={{ background: 'var(--s2)', color: 'var(--mut)' }}>
                {t('breeding.auto_calculation')}
              </div>

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setIsBreedingModalOpen(false)}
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
                  className="flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
                    color: 'var(--btx)',
                    boxShadow: '0 6px 18px -6px var(--ac)',
                  }}
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 rounded-full animate-spin" style={{ borderColor: 'rgba(255, 255, 255, 0.3)', borderTopColor: '#fff' }} />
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
                  <Baby className="w-4 h-4" />
                </span>
                <span>{t('breeding.lambing_declaration_title')}</span>
              </h3>
              <button
                onClick={() => setIsBirthModalOpen(false)}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--mut)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBirth} className="p-4 space-y-4">
              {formError && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
                  <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
                  <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('breeding.lambing_success')}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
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
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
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
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('breeding.lambing_date_label')}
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
                    value={birthForm.birthDate}
                    onChange={(e) => setBirthForm({ ...birthForm, birthDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('breeding.live_lambs_label')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="4"
                    required
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all font-bold tabular-nums"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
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
                  <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                    {t('breeding.stillborn_label')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="4"
                    className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all tabular-nums"
                    style={{
                      background: 'var(--s1)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      padding: '0.5625rem 0.8125rem',
                      color: 'var(--ink)',
                    }}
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
                <div className="p-3 rounded-lg space-y-3" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <input
                      type="checkbox"
                      id="createLambs"
                      checked={birthForm.createLambs}
                      onChange={(e) => setBirthForm({ ...birthForm, createLambs: e.target.checked })}
                      className="rounded"
                      style={{ accentColor: 'var(--ac)' }}
                    />
                    <label htmlFor="createLambs" className="text-xs font-semibold cursor-pointer" style={{ color: 'var(--ink)' }}>
                      {t('breeding.register_first_lamb')}
                    </label>
                  </div>

                  {birthForm.createLambs && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div>
                        <label className="block text-[10px] uppercase" style={{ color: 'var(--mut)' }}>{t('breeding.tag_label')}</label>
                        <input
                          type="text"
                          placeholder={t('breeding.tag_placeholder')}
                          className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                          style={{
                            background: 'var(--s1)',
                            border: '1px solid var(--line)',
                            borderRadius: '0.5rem',
                            padding: '0.375rem 0.5rem',
                            color: 'var(--ink)',
                          }}
                          value={birthForm.lamb1Tag}
                          onChange={(e) => setBirthForm({ ...birthForm, lamb1Tag: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase" style={{ color: 'var(--mut)' }}>{t('breeding.sex_label')}</label>
                        <select
                          className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                          style={{
                            background: 'var(--s1)',
                            border: '1px solid var(--line)',
                            borderRadius: '0.5rem',
                            padding: '0.375rem 0.5rem',
                            color: 'var(--ink)',
                          }}
                          value={birthForm.lamb1Sex}
                          onChange={(e) => setBirthForm({ ...birthForm, lamb1Sex: e.target.value })}
                        >
                          <option value="M">{t('breeding.male_lamb')}</option>
                          <option value="F">{t('breeding.female_lamb')}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase" style={{ color: 'var(--mut)' }}>{t('breeding.weight_label')}</label>
                        <input
                          type="number"
                          step="0.1"
                          className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                          style={{
                            background: 'var(--s1)',
                            border: '1px solid var(--line)',
                            borderRadius: '0.5rem',
                            padding: '0.375rem 0.5rem',
                            color: 'var(--ink)',
                          }}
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

              <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setIsBirthModalOpen(false)}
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
                  className="flex items-center space-x-1.5 rtl:space-x-reverse px-4 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, var(--ac), color-mix(in srgb, var(--ac) 74%, #000))',
                    color: 'var(--btx)',
                    boxShadow: '0 6px 18px -6px var(--ac)',
                  }}
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 rounded-full animate-spin" style={{ borderColor: 'rgba(255, 255, 255, 0.3)', borderTopColor: '#fff' }} />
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