import { useEffect, useState } from 'react'
import { Outlet, useLocation, useMatches } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import BottomNav from '../components/BottomNav'
import DemoRibbon from '../components/DemoRibbon'
import { cn } from '../lib/cn'

// Shared frame for all logged-in roles. bottomNav = farmer mobile-first (tabs instead of drawer).
// Routes with handle.immersive (an open chat) get the whole phone screen below the top bar.
export default function AppShell({ items, bottomNav = false }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  const immersive = useMatches().some((m) => m.handle?.immersive)

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <Navbar variant="app" onMenu={bottomNav ? undefined : () => setOpen(true)} />
      <div className="flex flex-1">
        <Sidebar items={items} open={open} onClose={() => setOpen(false)} drawer={!bottomNav} />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className={cn('mx-auto w-full max-w-6xl flex-1', immersive ? 'lg:px-6 lg:py-6' : 'px-4 py-6 sm:px-6')}>
            <Outlet />
          </main>
          <DemoRibbon className={cn(immersive ? 'max-lg:hidden' : bottomNav && 'mb-[calc(3.5rem+env(safe-area-inset-bottom))] lg:mb-0')} />
        </div>
      </div>
      {bottomNav && !immersive && <BottomNav items={items} />}
    </div>
  )
}
