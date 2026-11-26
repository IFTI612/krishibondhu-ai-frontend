import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Navbar from '../components/Navbar'
import Logo from '../components/Logo'
import DemoRibbon from '../components/DemoRibbon'

export default function PublicLayout() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar variant="public" />
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <div>
            <Logo />
            <p className="mt-2 text-sm text-slate-500">{t('footer.made')}</p>
          </div>
          <p className="text-sm text-slate-500">{t('footer.rights')}</p>
        </div>
        <DemoRibbon />
      </footer>
    </div>
  )
}
