import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import * as english from './locals/en.generated.json';
import * as russia from './locals/ru.generated.json';
import * as spain from './locals/es.generated.json';
import * as poland from './locals/pl.generated.json';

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
  })
  .then();
