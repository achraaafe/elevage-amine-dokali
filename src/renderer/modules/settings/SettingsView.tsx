import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Settings as SettingsIcon,
  Save,
  Database,
  Download,
  Upload,
  RefreshCw,
  Check,
  X,
  Building,
  Bell,
  Clock,
  Send,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    farmName: 'Élevage Ovin Sardi El Baraka',
    ownerName: 'Haj Mohamed Al-Chaouia',
    location: 'Settat, Chaouia-Ouardigha',
    phone: '+212 661 234567',
    registrationNumber: 'MA-SARDI-2026-089',
    language: 'fr',
    currency: 'MAD',
  });
  const [notificationSettings, setNotificationSettings] = useState({
    telegramNotificationsEnabled: true,
    telegramDailySummaryTime: '20:00',
  });
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [testMessageResult, setTestMessageResult] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      if (window.api) {
        const res = await window.api.getFarmSettings();
        if (res.success && res.data) {
          setFormData({
            farmName: res.data.farmName || res.data.farm_name || '',
            ownerName: res.data.ownerName || res.data.owner_name || '',
            location: res.data.location || '',
            phone: res.data.phone || '',
            registrationNumber: res.data.registrationNumber || res.data.registration_number || '',
            language: res.data.language || 'fr',
            currency: res.data.currency || 'MAD',
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);
    
    if (!formData.farmName.trim()) {
      setFormError(t('settings.farm_name_required'));
      return;
    }

    setFormLoading(true);
    console.log('Sauvegarde des paramètres:', formData);

    try {
      if (window.api) {
        const res = await window.api.updateFarmSettings(formData);
        console.log('Réponse updateFarmSettings:', res);
        
        if (res.success) {
          setFormSuccess(true);
          setTimeout(() => setFormSuccess(false), 3000);
        } else {
          setFormError(res.error || t('settings.save_error'));
        }
      }
    } catch (err: any) {
      console.error('Erreur lors de la sauvegarde:', err);
      setFormError(err.message || t('settings.generic_error'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleBackup = async () => {
    try {
      setBackupMessage(t('settings.backup_creating'));
      if (window.api) {
        const res = await window.api.createDatabaseBackup();
        if (res.success) {
          setBackupMessage(t('settings.backup_success', { path: res.path }));
        } else if (res.canceled) {
          setBackupMessage(null);
        } else {
          setBackupMessage(t('settings.backup_error', { error: res.error }));
        }
      }
    } catch (e: any) {
      setBackupMessage(t('settings.error_message', { message: e.message }));
    }
  };

  const handleTestTelegram = async () => {
    setTestMessageResult(t('settings.test_sending'));
    try {
      const response = await fetch('/.netlify/functions/telegram-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'test',
          data: { message: 'Test de notification Sardi Farm Manager' }
        }),
      });
      const result = await response.json();
      if (result.success) {
        setTestMessageResult('✅ Message test envoyé avec succès');
      } else {
        setTestMessageResult(`❌ Erreur: ${result.error}`);
      }
    } catch (error: any) {
      setTestMessageResult(`❌ Erreur: ${error.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          {t('nav.settings')}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t('settings.page_subtitle')}
        </p>
      </div>

      {/* Farm Information Card */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-xs">
        <h3 className="text-sm font-bold text-foreground mb-4 flex items-center space-x-2 rtl:space-x-reverse">
          <Building className="w-4 h-4 text-primary" />
          <span>{t('settings.farm_id_title')}</span>
        </h3>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          {formError && (
            <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-500">{formError}</p>
            </div>
          )}

          {formSuccess && (
            <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-emerald-500">{t('settings.save_success')}</p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1">
                {t('settings.farm_name_label')}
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
                {t('settings.owner_label')}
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
                {t('settings.location_label')}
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
                {t('settings.phone_label')}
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
                {t('settings.registration_label')}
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
                <span>{t('settings.settings_saved')}</span>
              </span>
            )}
            {!isSaved && <div />}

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
                  <Save className="w-3.5 h-3.5" />
                  <span>{t('common.save')}</span>
                </>
              )}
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
          {t('settings.backup_description')}
        </p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            onClick={handleBackup}
            className="flex items-center space-x-2 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-4 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>{t('settings.create_backup')}</span>
          </button>
        </div>

        {backupMessage && (
          <div className="mt-3 p-3 rounded-lg bg-accent/60 border border-border text-xs text-foreground font-mono">
            {backupMessage}
          </div>
        )}
      </div>

      {/* Telegram Notifications Card */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-xs">
        <h3 className="text-sm font-bold text-foreground mb-2 flex items-center space-x-2 rtl:space-x-reverse">
          <Bell className="w-4 h-4 text-primary" />
          <span>{t('settings.telegram_title')}</span>
        </h3>
        <p className="text-xs text-muted-foreground mb-4">
          {t('settings.telegram_description')}
        </p>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-xs font-semibold text-foreground">{t('settings.enable_notifications')}</label>
              <p className="text-[10px] text-muted-foreground">{t('settings.notifications_subtitle')}</p>
            </div>
            <button
              onClick={() => setNotificationSettings({
                ...notificationSettings,
                telegramNotificationsEnabled: !notificationSettings.telegramNotificationsEnabled
              })}
              className={`w-12 h-6 rounded-full transition-colors ${
                notificationSettings.telegramNotificationsEnabled
                  ? 'bg-primary'
                  : 'bg-muted'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  notificationSettings.telegramNotificationsEnabled
                    ? 'translate-x-6'
                    : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground flex items-center space-x-2 rtl:space-x-reverse">
              <Clock className="w-3.5 h-3.5" />
              <span>{t('settings.daily_summary_time')}</span>
            </label>
            <p className="text-[10px] text-muted-foreground mb-2">{t('settings.daily_summary_hint')}</p>
            <input
              type="time"
              className="w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
              value={notificationSettings.telegramDailySummaryTime}
              onChange={(e) => setNotificationSettings({
                ...notificationSettings,
                telegramDailySummaryTime: e.target.value
              })}
            />
          </div>

          <button
            onClick={handleTestTelegram}
            className="flex items-center space-x-2 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-4 py-2 rounded-lg text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4 text-primary" />
            <span>{t('settings.send_test')}</span>
          </button>

          {testMessageResult && (
            <div className={`mt-3 p-3 rounded-lg border text-xs ${
              testMessageResult.includes('succès')
                ? 'bg-success/10 border-success/20 text-success'
                : 'bg-destructive/10 border-destructive/20 text-destructive'
            }`}>
              {testMessageResult}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};