import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';

import i18n from './index';

interface I18nProviderProps {
  lang: 'ko' | 'en';
  children: React.ReactNode;
}

export function I18nProvider({ lang, children }: I18nProviderProps) {
  useEffect(() => {
    if (i18n.language !== lang) {
      void i18n.changeLanguage(lang);
    }
  }, [lang]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
