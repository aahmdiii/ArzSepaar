import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import * as english from './locals/english/transations.json';
import * as russia from './locals/russia/transations.json';

const resources = {
  en: {
    translation: english,
  },
  ru: {
    translation: russia,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources: resources,
    lng: localStorage.getItem('i18n') || 'en',
    interpolation: {
      escapeValue: false,
    },
  });


export default i18n;
