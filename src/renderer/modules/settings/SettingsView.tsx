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
    whatsappEnabled: false,
    whatsappNumber: '',
    whatsappDailySummaryTime: '20:00',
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
            farmName: res.data.farmName || '',
            ownerName: res.data.ownerName || '',
            location: res.data.location || '',
            phone: res.data.phone || '',
            registrationNumber: res.data.registrationNumber || '',
            language: res.data.language || 'fr',
            currency: res.data.currency || 'MAD',
          });
          setNotificationSettings({
            whatsappEnabled: res.data.whatsappEnabled || false,
            whatsappNumber: res.data.whatsappNumber || '',
            whatsappDailySummaryTime: res.data.whatsappDailySummaryTime || '20:00',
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
      setFormError('اسم الضيعة مطلوب');
      return;
    }

    setFormLoading(true);
    console.log('Sauvegarde des paramètres:', { ...formData, ...notificationSettings });

    try {
      if (window.api) {
        const res = await window.api.updateFarmSettings({ 
          ...formData, 
          ...notificationSettings 
        });
        console.log('Réponse updateFarmSettings:', res);
        
        if (res.success) {
          setFormSuccess(true);
          setTimeout(() => setFormSuccess(false), 3000);
          // Reload settings to confirm persistence
          await loadSettings();
        } else {
          const errorMsg = res.error || 'حدث خطأ أثناء الحفظ';
          console.error('Erreur de sauvegarde:', errorMsg);
          setFormError(errorMsg);
        }
      }
    } catch (err: any) {
      console.error('Erreur lors de la sauvegarde:', err);
      setFormError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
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
      const response = await fetch('/.netlify/functions/whatsapp-alert', {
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
    <div className="space-y-6 max-w-4xl animate-in">
      <div>
        <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
          {t('nav.settings')}
        </h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
          {t('settings.page_subtitle')}
        </p>
      </div>

      {/* Farm Information Card */}
      <div 
        className="p-6 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          borderRadius: '1.125rem',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <h3 className="text-sm font-bold mb-4 flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
          <span style={{ color: 'var(--ac)' }}>
            <Building className="w-4 h-4" />
          </span>
          <span>{t('settings.farm_id_title')}</span>
        </h3>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          {formError && (
            <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'rgba(239, 68, 68, 0.13)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              <X className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#EF4444' }} />
              <p className="text-xs" style={{ color: '#EF4444' }}>{formError}</p>
            </div>
          )}

          {formSuccess && (
            <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-xl" style={{ background: 'var(--acs)', border: '1px solid var(--acs)' }}>
              <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--ac)' }} />
              <p className="text-xs" style={{ color: 'var(--ac)' }}>{t('settings.save_success')}</p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                {t('settings.farm_name_label')}
              </label>
              <input
                type="text"
                className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                style={{
                  background: 'var(--s1)',
                  border: '1px solid var(--line)',
                  borderRadius: '0.75rem',
                  padding: '0.5625rem 0.8125rem',
                  color: 'var(--ink)',
                }}
                value={formData.farmName}
                onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                {t('settings.owner_label')}
              </label>
              <input
                type="text"
                className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                style={{
                  background: 'var(--s1)',
                  border: '1px solid var(--line)',
                  borderRadius: '0.75rem',
                  padding: '0.5625rem 0.8125rem',
                  color: 'var(--ink)',
                }}
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                {t('settings.location_label')}
              </label>
              <input
                type="text"
                className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                style={{
                  background: 'var(--s1)',
                  border: '1px solid var(--line)',
                  borderRadius: '0.75rem',
                  padding: '0.5625rem 0.8125rem',
                  color: 'var(--ink)',
                }}
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                {t('settings.phone_label')}
              </label>
              <input
                type="text"
                className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                style={{
                  background: 'var(--s1)',
                  border: '1px solid var(--line)',
                  borderRadius: '0.75rem',
                  padding: '0.5625rem 0.8125rem',
                  color: 'var(--ink)',
                }}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1" style={{ color: 'var(--mut)' }}>
                {t('settings.registration_label')}
              </label>
              <input
                type="text"
                className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
                style={{
                  background: 'var(--s1)',
                  border: '1px solid var(--line)',
                  borderRadius: '0.75rem',
                  padding: '0.5625rem 0.8125rem',
                  color: 'var(--ink)',
                }}
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--line)' }}>
            {isSaved && (
              <span className="text-xs font-medium flex items-center space-x-1 rtl:space-x-reverse" style={{ color: 'var(--ac)' }}>
                <Check className="w-3.5 h-3.5" />
                <span>{t('settings.settings_saved')}</span>
              </span>
            )}
            {!isSaved && <div />}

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
                  <Save className="w-3.5 h-3.5" />
                  <span>{t('common.save')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Backup and Data Safety Card */}
      <div 
        className="p-6 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          borderRadius: '1.125rem',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <h3 className="text-sm font-bold mb-2 flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
          <span style={{ color: 'var(--ac)' }}>
            <Database className="w-4 h-4" />
          </span>
          <span>{t('nav.backup')}</span>
        </h3>
        <p className="text-xs mb-4" style={{ color: 'var(--mut)' }}>
          {t('settings.backup_description')}
        </p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            onClick={handleBackup}
            className="flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            style={{
              background: 'var(--s2)',
              border: '1px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            <Download className="w-4 h-4" style={{ color: 'var(--ac)' }} />
            <span>{t('settings.create_backup')}</span>
          </button>
        </div>

        {backupMessage && (
          <div className="mt-3 p-3 rounded-lg text-xs font-mono" style={{ background: 'var(--s2)', border: '1px solid var(--line)', color: 'var(--ink)' }}>
            {backupMessage}
          </div>
        )}
      </div>

      {/* WhatsApp Notifications Card */}
      <div 
        className="p-6 transition-all duration-200 hover:-translate-y-1"
        style={{
          background: 'var(--s1)',
          border: '1px solid var(--line)',
          borderRadius: '1.125rem',
          boxShadow: 'var(--sh)',
          backdropFilter: 'blur(10px) saturate(150%)',
        }}
      >
        <h3 className="text-sm font-bold mb-2 flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
          <span style={{ color: 'var(--ac)' }}>
            <Bell className="w-4 h-4" />
          </span>
          <span>تنبيهات واتساب (WhatsApp)</span>
        </h3>
        <p className="text-xs mb-4" style={{ color: 'var(--mut)' }}>
          استقبل ملخصات يومية عن حالة الضيعة عبر واتساب
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
              <span>رقم واتساب</span>
            </label>
            <p className="text-[10px] mb-2" style={{ color: 'var(--mut)' }}>Format international (ex: +212 661 234567)</p>
            <input
              type="tel"
              placeholder="+212 661 234567"
              className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                borderRadius: '0.75rem',
                padding: '0.5625rem 0.8125rem',
                color: 'var(--ink)',
              }}
              value={notificationSettings.whatsappNumber}
              onChange={(e) => setNotificationSettings({
                ...notificationSettings,
                whatsappNumber: e.target.value
              })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>تفعيل الإشعارات</label>
              <p className="text-[10px]" style={{ color: 'var(--mut)' }}>إرسال الملخص اليومي</p>
            </div>
            <button
              onClick={() => setNotificationSettings({
                ...notificationSettings,
                whatsappEnabled: !notificationSettings.whatsappEnabled
              })}
              className="w-12 h-6 rounded-full transition-colors cursor-pointer"
              style={{
                background: notificationSettings.whatsappEnabled ? 'var(--ac)' : 'var(--s2)',
              }}
            >
              <div
                className="w-5 h-5 rounded-full shadow-sm transition-transform"
                style={{
                  background: '#fff',
                  transform: notificationSettings.whatsappEnabled ? 'translateX(1.5rem)' : 'translateX(0.125rem)',
                }}
              />
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold flex items-center space-x-2 rtl:space-x-reverse" style={{ color: 'var(--ink)' }}>
              <Clock className="w-3.5 h-3.5" style={{ color: 'var(--ac)' }} />
              <span>وقت الملخص اليومي</span>
            </label>
            <p className="text-[10px] mb-2" style={{ color: 'var(--mut)' }}>Fuseau Africa/Casablanca</p>
            <input
              type="time"
              className="w-full text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] transition-all"
              style={{
                background: 'var(--s1)',
                border: '1px solid var(--line)',
                borderRadius: '0.75rem',
                padding: '0.5625rem 0.8125rem',
                color: 'var(--ink)',
              }}
              value={notificationSettings.whatsappDailySummaryTime}
              onChange={(e) => setNotificationSettings({
                ...notificationSettings,
                whatsappDailySummaryTime: e.target.value
              })}
            />
          </div>

          <button
            onClick={handleTestTelegram}
            className="flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            style={{
              background: 'var(--s2)',
              border: '1px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            <Send className="w-4 h-4" style={{ color: 'var(--ac)' }} />
            <span>إرسال رسالة تجريبية</span>
          </button>

          {testMessageResult && (
            <div className="mt-3 p-3 rounded-lg border text-xs" style={{
              background: testMessageResult.includes('succès') ? 'var(--acs)' : 'rgba(239, 68, 68, 0.13)',
              borderColor: testMessageResult.includes('succès') ? 'var(--acs)' : 'rgba(239, 68, 68, 0.2)',
              color: testMessageResult.includes('succès') ? 'var(--ac)' : '#EF4444',
            }}>
              {testMessageResult}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};