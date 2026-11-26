import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import i18n, { LANG_KEY } from '../i18n'

export const useLangStore = create(
  persist(
    (set, get) => ({
      lang: i18n.language === 'bn' ? 'bn' : 'en',
      setLang: (lang) => {
        i18n.changeLanguage(lang)
        document.documentElement.lang = lang
        set({ lang })
      },
      toggleLang: () => get().setLang(get().lang === 'en' ? 'bn' : 'en'),
    }),
    { name: LANG_KEY, partialize: (s) => ({ lang: s.lang }) },
  ),
)
