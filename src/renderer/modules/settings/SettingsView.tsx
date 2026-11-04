import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Settings,
  Database,
  Save,
  Check,
  Shield,
  Download,
  Building,
  User,
  MapPin,
  Phone,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    farmName: 'Élevage Ovin Sardi El Baraka',
    ownerName: 'Éleveur Sardi',
    location: 'Région Chaouia-Ouardigha / Settat, Maroc',
    phone: '0661000000',
    registrationNumber: 'MA-SARDI-2026',
  });
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      if (window.api) {
        const res = await window.api.getFarmSettings();
        if (res.success && res.data) {
          setFormData({
            farmName: res.data.farmName || '',
            ownerName: res.data.ownerName || '',
            location: res.data.location || '',
            phone: res.data.phone || '',
            registrationNumber: res.data.registrationNumber || '',
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (window.api) {
        const res = await window.api.updateFarmSettings(formData);
        if (res.success) {
          setIsSaved(true);
          setTimeout(() => setIsSaved(false), 3000);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBackup = async () => {
    try {
      setBackupMessage('Création de la copie de sauvegarde sécurisée...');
      if (window.api) {
        const res = await window.api.createDatabaseBackup();
        if (res.success) {
          setBackupMessage(`Sauvegarde créée avec succès : ${res.path}`);
        } else if (res.canceled) {
          setBackupMessage(null);
        } else {
          setBackupMessage(`Erreur de sauvegarde: ${res.error}`);
        }
      }
    } catch (e: any) {
      setBackupMessage(`Erreur: ${e.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          {t('nav.settings')}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Paramètres généraux de l'exploitation ovine et sécurité des données
        </p>
      </div>

      {/* Farm Information Card */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-xs">
        <h3 className="text-sm font-bold text-foreground mb-4 flex items-center space-x-2 rtl:space-x-reverse">
          <Building className="w-4 h-4 text-primary" />
          <span>Fiche d'identification de l'élevage</span>
        </h3>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                Nom de la ferme / Élevage
              </label>
              <input
                type="text"
                className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                value={formData.farmName}
                onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                Propriétaire / Responsable
              </label>
              <input
                type="text"
                className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                Localisation / Province
              </label>
              <input
                type="text"
                className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                Téléphone de contact
              </label>
              <input
                type="text"
                className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                N° d'immatriculation / ONSSA
              </label>
              <input
                type="text"
                className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            {isSaved && (
              <span className="text-xs text-success font-medium flex items-center space-x-1 rtl:space-x-reverse">
                <Check className="w-3.5 h-3.5" />
                <span>Paramètres enregistrés avec succès</span>
              </span>
            )}
            {!isSaved && <div />}

            <button
              type="submit"
              className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground px-4 py-2 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t('common.save')}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Backup and Data Safety Card */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-xs">
        <h3 className="text-sm font-bold text-foreground mb-2 flex items-center space-x-2 rtl:space-x-reverse">
          <Database className="w-4 h-4 text-primary" />
          <span>{t('nav.backup')}</span>
        </h3>
        <p className="text-xs text-muted-foreground mb-4">
          Toutes les données de la ferme (fiches de moutons, pesées, généalogie, vaccins, factures) sont stockées dans une base de données SQLite locale 100% hors-ligne. Vous pouvez exporter une copie de sécurité à chaud sur une clé USB ou un disque externe à tout moment.
        </p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            onClick={handleBackup}
            className="flex items-center space-x-2 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-4 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Créer une sauvegarde maintenant (.sqlite)</span>
          </button>
        </div>

        {backupMessage && (
          <div className="mt-3 p-3 rounded-lg bg-accent/60 border border-border text-xs text-foreground font-mono">
            {backupMessage}
          </div>
        )}
      </div>
    </div>
  );
};
