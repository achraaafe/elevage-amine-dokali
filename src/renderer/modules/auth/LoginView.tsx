import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { FadeInUp } from '../../components/animations/FadeIn';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const LoginView: React.FC = () => {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Vérification simple du mot de passe
      const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'sardi2024';
      
      if (password === ADMIN_PASSWORD) {
        // Stocker l'authentification dans localStorage
        localStorage.setItem('isAuthenticated', 'true');
        // Recharger la page pour accéder à l'application
        window.location.reload();
      } else {
        setError(t('login.invalid_password'));
      }
    } catch (err: any) {
      setError(t('login.generic_error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <FadeInUp className="w-full max-w-md">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">
              Sardi Farm Manager
            </h1>
            <p className="text-sm text-slate-400">
              {t('login.subtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('login.password')}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.password_placeholder')}
                required
                autoFocus
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {error && (
              <div className="flex items-start space-x-2 rtl:space-x-reverse p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-500">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-all"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t('login.loading')}</span>
                </span>
              ) : (
                <span className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                  <span>{t('login.access')}</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-700 text-center">
            <p className="text-xs text-slate-500">
              Mot de passe par défaut: sardi2024
            </p>
          </div>
        </div>
      </FadeInUp>
    </div>
  );
};