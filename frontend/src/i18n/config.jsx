/* eslint-disable */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  fallbackLng: 'english',
  lng: 'english',
  resources: {
    english: {
      translations: require('./locales/english/translations.json'),
    },
    russian: {
      translations: require('./locales/russian/translations.json'),
    },
  },
  ns: ['translations'],
  defaultNS: 'translations',
});

i18n.languages = ['english', 'russian'];

export default i18n;
