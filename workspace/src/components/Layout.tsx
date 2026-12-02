import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { navItems } from '../data'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const title = navItems.find((n) => n.to === pathname)?.label ?? ''
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:ps-64 print:ps-0">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="mx-auto max-w-7xl p-4 md:p-8">
          <div className="mb-6">
            <p className="text-xs text-muted">WorkSpace / {title}</p>
            <h1 className="text-2xl font-bold text-brand">{title}</h1>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
