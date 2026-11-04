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

export const BreedingView: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'gestations' | 'breedings' | 'births'>('gestations');
  const [animals, setAnimals] = useState<any[]>([]);
  const [breedingsList, setBreedingsList] = useState<any[]>([]);
  const [gestationsList, setGestationsList] = useState<any[]>([]);
  const [birthsList, setBirthsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (window.api) {
        const [animalsRes, breedingsRes, gestationsRes, birthsRes] = await Promise.all([
          window.api.getAnimals(),
          window.api.getBreedings(),
          window.api.getGestations(),
          window.api.getBirths(),
        ]);

        if (animalsRes.success) setAnimals(animalsRes.data || []);
        if (breedingsRes.success) setBreedingsList(breedingsRes.data || []);
        if (gestationsRes.success) setGestationsList(gestationsRes.data || []);
        if (birthsRes.success) setBirthsList(birthsRes.data || []);
      }
    } catch (e) {
      console.error('Error loading breeding data:', e);
    } finally {
      setLoading(false);
    }
  };

  const rams = animals.filter((a) => a.sex === 'M' && a.status === 'active');
  const ewes = animals.filter((a) => a.sex === 'F' && a.status === 'active');

  // Handle Recording a New Breeding (Saillie) + Auto-create Gestation (150 days)
  const handleCreateBreeding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!breedingForm.ramId || !breedingForm.eweId) return;

    try {
      if (window.api) {
        const breedingRes = await window.api.createBreeding({
          ramId: parseInt(breedingForm.ramId),
          eweId: parseInt(breedingForm.eweId),
          breedingDate: breedingForm.breedingDate,
          type: breedingForm.type,
          notes: breedingForm.notes,
        });

        if (breedingRes.success) {
          // Calculate expected due date (+150 days)
          const date = new Date(breedingForm.breedingDate);
          date.setDate(date.getDate() + 150);
          const expectedDueDate = date.toISOString().slice(0, 10);

          await window.api.createGestation({
            eweId: parseInt(breedingForm.eweId),
            breedingId: breedingRes.data.id,
            confirmationDate: breedingForm.breedingDate,
            expectedDueDate,
            status: 'confirmed',
            notes: `Saillie avec le bélier #${breedingForm.ramId}`,
          });

          setIsBreedingModalOpen(false);
          setBreedingForm({
            ramId: '',
            eweId: '',
            breedingDate: new Date().toISOString().slice(0, 10),
            type: 'controlled',
            notes: '',
          });
          loadData();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Birth Declaration (Mise bas)
  const handleCreateBirth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthForm.eweId) return;

    try {
      if (window.api) {
        const res = await window.api.createBirth({
          gestationId: birthForm.gestationId ? parseInt(birthForm.gestationId) : null,
          eweId: parseInt(birthForm.eweId),
          ramId: birthForm.ramId ? parseInt(birthForm.ramId) : null,
          birthDate: birthForm.birthDate,
          totalLambs: parseInt(birthForm.totalLambs.toString()),
          liveLambs: parseInt(birthForm.liveLambs.toString()),
          stillbornLambs: parseInt(birthForm.stillbornLambs.toString()),
          deliveryType: birthForm.deliveryType,
          notes: birthForm.notes,
        });

        if (res.success) {
          // If auto-create lamb requested
          if (birthForm.createLambs && birthForm.liveLambs > 0 && birthForm.lamb1Tag) {
            await window.api.createAnimal({
              tagNumber: birthForm.lamb1Tag,
              name: `Agneau de ${birthForm.birthDate}`,
              sex: birthForm.lamb1Sex,
              breed: 'Sardi',
              birthDate: birthForm.birthDate,
              acquisitionType: 'born_on_farm',
              motherId: parseInt(birthForm.eweId),
              fatherId: birthForm.ramId ? parseInt(birthForm.ramId) : null,
              currentWeight: parseFloat(birthForm.lamb1Weight.toString()) || 4,
              notes: `Né sur la ferme (Agnelage #${res.data?.id || ''})`,
            });
          }

          setIsBirthModalOpen(false);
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
          loadData();
        }
      }
    } catch (err) {
      console.error(err);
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
            <span>Reproduction, Gestations & Mises bas</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Gestion du cycle de reproduction ovin Sardi : saillies, gestation de 150 jours et naissances
          </p>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            onClick={() => setIsBreedingModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Enregistrer une saillie</span>
          </button>
          <button
            onClick={() => setIsBirthModalOpen(true)}
            className="flex items-center space-x-1.5 rtl:space-x-reverse bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Baby className="w-3.5 h-3.5 text-warning" />
            <span>Déclarer une naissance</span>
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
          <span>Gestations en cours ({gestationsList.filter((g) => g.status === 'confirmed').length})</span>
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
          <span>Historique des saillies ({breedingsList.length})</span>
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
          <span>Mises bas & Agnelages ({birthsList.length})</span>
        </button>
      </div>

      {/* TAB 1: GESTATIONS EN COURS */}
      {activeTab === 'gestations' && (
        <div className="space-y-4">
          {gestationsList.filter((g) => g.status === 'confirmed').length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground shadow-xs">
              <Clock className="w-10 h-10 mx-auto mb-2 opacity-30 text-warning" />
              <p className="font-semibold text-sm">Aucune gestation en cours enregistrée</p>
              <p className="text-xs mt-1">
                Lorsque vous enregistrez une saillie, le suivi de la gestation de 150 jours apparaîtra automatiquement ici.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gestationsList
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
                            <span className="text-xs font-bold text-foreground">Brebis</span>
                            <span className="font-mono text-xs font-semibold text-primary">
                              {ewe?.tagNumber || `#${gestation.eweId}`}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {ewe?.name ? `"${ewe.name}"` : 'Race Sardi pure'}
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
                            ? 'Mise bas imminente !'
                            : `Reste ${progress.daysLeft} jours`}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>{progress.elapsedDays} j écoulés</span>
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
                          <span>Prévu le : <strong className="text-foreground">{gestation.expectedDueDate}</strong></span>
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
                          Déclarer mise bas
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
                  <th className="px-4 py-3 text-start">Date de saillie</th>
                  <th className="px-4 py-3 text-start">Bélier reproducteur (Père)</th>
                  <th className="px-4 py-3 text-start">Brebis saillie (Mère)</th>
                  <th className="px-4 py-3 text-start">Type de lutte</th>
                  <th className="px-4 py-3 text-start">Remarques</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {breedingsList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                      Aucune saillie enregistrée pour le moment.
                    </td>
                  </tr>
                ) : (
                  breedingsList.map((b) => {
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
                          {b.type === 'controlled' ? 'Lutte contrôlée' : 'Lutte naturelle en parc'}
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
                  <th className="px-4 py-3 text-start">Date de mise bas</th>
                  <th className="px-4 py-3 text-start">Brebis (Mère)</th>
                  <th className="px-4 py-3 text-start">Père présumé</th>
                  <th className="px-4 py-3 text-start">Agneaux vivants</th>
                  <th className="px-4 py-3 text-start">Mort-nés</th>
                  <th className="px-4 py-3 text-start">Type de mise bas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {birthsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                      Aucune mise bas enregistrée.
                    </td>
                  </tr>
                ) : (
                  birthsList.map((birth) => {
                    const ewe = animals.find((a) => a.id === birth.eweId);
                    const ram = animals.find((a) => a.id === birth.ramId);
                    return (
                      <tr key={birth.id} className="hover:bg-accent/40 transition-colors">
                        <td className="px-4 py-3 font-mono text-muted-foreground">{birth.birthDate}</td>
                        <td className="px-4 py-3 font-bold text-foreground">
                          {ewe?.tagNumber || `#${birth.eweId}`}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {ram ? ram.tagNumber : 'Non spécifié'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success">
                            {birth.liveLambs} agneau(x) vivant(s)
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
                          {birth.deliveryType === 'normal' ? 'Normal / Eutocique' : 'Assisté / Dystocique'}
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
                <span>Enregistrer un accouplement (Saillie)</span>
              </h3>
              <button
                onClick={() => setIsBreedingModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBreeding} className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Bélier reproducteur (Fahl Sardi) *
                </label>
                <select
                  required
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={breedingForm.ramId}
                  onChange={(e) => setBreedingForm({ ...breedingForm, ramId: e.target.value })}
                >
                  <option value="">-- Sélectionner un bélier --</option>
                  {rams.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.tagNumber} {r.name ? `(${r.name})` : ''} - {r.currentWeight}kg
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                  Brebis saillie *
                </label>
                <select
                  required
                  className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                  value={breedingForm.eweId}
                  onChange={(e) => setBreedingForm({ ...breedingForm, eweId: e.target.value })}
                >
                  <option value="">-- Sélectionner une brebis --</option>
                  {ewes.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.tagNumber} {e.name ? `(${e.name})` : ''} - {e.currentWeight}kg
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Date de saillie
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
                    Mode
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={breedingForm.type}
                    onChange={(e) => setBreedingForm({ ...breedingForm, type: e.target.value })}
                  >
                    <option value="controlled">Lutte contrôlée (en main)</option>
                    <option value="natural">Lutte libre en parc</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Calcul automatique :</span> Une fiche de gestation de 150 jours sera créée avec la date estimée de mise bas.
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
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirmer la saillie</span>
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
                <span>Déclaration d'agnelage (Mise bas)</span>
              </h3>
              <button
                onClick={() => setIsBirthModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBirth} className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Brebis mère *
                  </label>
                  <select
                    required
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={birthForm.eweId}
                    onChange={(e) => setBirthForm({ ...birthForm, eweId: e.target.value })}
                  >
                    <option value="">-- Sélectionner la mère --</option>
                    {ewes.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.tagNumber} {e.name ? `(${e.name})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Père (Bélier)
                  </label>
                  <select
                    className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    value={birthForm.ramId}
                    onChange={(e) => setBirthForm({ ...birthForm, ramId: e.target.value })}
                  >
                    <option value="">-- Non spécifié --</option>
                    {rams.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.tagNumber} {r.name ? `(${r.name})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                    Date mise bas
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
                    Agneaux vivants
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
                    Mort-nés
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
                      Enregistrer immédiatement le premier agneau au cheptel
                    </label>
                  </div>

                  {birthForm.createLambs && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div>
                        <label className="block text-[10px] text-muted-foreground uppercase">Boucle</label>
                        <input
                          type="text"
                          placeholder="2026-AGN-..."
                          className="w-full bg-background border border-border rounded px-2 py-1 text-xs"
                          value={birthForm.lamb1Tag}
                          onChange={(e) => setBirthForm({ ...birthForm, lamb1Tag: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground uppercase">Sexe</label>
                        <select
                          className="w-full bg-background border border-border rounded px-2 py-1 text-xs"
                          value={birthForm.lamb1Sex}
                          onChange={(e) => setBirthForm({ ...birthForm, lamb1Sex: e.target.value })}
                        >
                          <option value="M">Mâle (Agneau)</option>
                          <option value="F">Femelle (Agnelle)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground uppercase">Poids (kg)</label>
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
                  className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Valider l'agnelage</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
