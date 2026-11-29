import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './locales/fr.json';
import ar from './locales/ar.json';

const savedLang = localStorage.getItem('sardi_language') || 'fr';

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    ar: { translation: ar },
  },
  lng: savedLang,
  fallbackLng: 'fr',
  interpolation: {
    escapeValue: false,
  },
});

export const applyDocumentDirection = (lang: string) => {
  const isRtl = lang === 'ar';
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  localStorage.setItem('sardi_language', lang);
  document.body.classList.toggle('rtl', isRtl);
  document.body.classList.toggle('ltr', !isRtl);
};

// Initial setup
applyDocumentDirection(savedLang);

i18n.on('languageChanged', (lng) => {
  applyDocumentDirection(lng);
});

// Apply direction after language change without recursion
const applyDirAfterLangChange = (lng: string) => {
  setTimeout(() => {
    applyDocumentDirection(lng);
  }, 0);
};

export default i18n;
