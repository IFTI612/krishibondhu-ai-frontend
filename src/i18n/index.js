import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import bn from './bn.json'

export const LANG_KEY = 'kb-lang'

// Read the persisted language synchronously so the first paint is already in the right language.
function storedLang() {
  try {
    return JSON.parse(localStorage.getItem(LANG_KEY))?.state?.lang === 'bn' ? 'bn' : 'en'
  } catch {
    return 'en'
  }
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, bn: { translation: bn } },
  lng: storedLang(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

document.documentElement.lang = i18n.language

export default i18n
