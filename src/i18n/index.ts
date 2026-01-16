import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

import en from './en';
import zh from './zh';

const resources = {
  en: { translation: en },
  zh: { translation: zh },
};

const LANGUAGE_KEY = 'user-language';

const initI18n = async () => {
  let savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);

  if (!savedLanguage) {
    // If no language is saved, we don't set a default here because we want to force selection
    // But i18next needs a fallback. We'll set it to device locale or 'en' but handle the "first launch" logic in navigation.
    // However, to make i18n work immediately if we skip selection (e.g. during dev), we pick something.
    // For the requirement "select on first use", we will check AsyncStorage in Navigation.
    
    const deviceLanguage = Localization.getLocales()[0].languageCode;
    savedLanguage = deviceLanguage === 'zh' ? 'zh' : 'en';
  }

  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: savedLanguage,
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
      compatibilityJSON: 'v3',
    });
};

initI18n();

export default i18n;
