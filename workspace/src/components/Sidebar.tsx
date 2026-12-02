import { NavLink } from 'react-router-dom'
import { X, Sparkles } from 'lucide-react'
import { navItems } from '../data'

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden print:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 start-0 z-40 flex w-64 flex-col overflow-y-auto border-e border-line bg-surface p-5 transition-transform duration-300 print:hidden
        ${open ? 'translate-x-0' : 'max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full'}`}>
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-white"><Sparkles size={20} /></div>
            <span className="text-xl font-bold tracking-wide text-brand">WorkSpace</span>
          </div>
          <button className="text-muted lg:hidden" onClick={onClose} aria-label="إغلاق"><X size={20} /></button>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${isActive ? 'bg-rose/40 text-brand' : 'text-muted hover:bg-rose/20 hover:text-brand'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-4 text-xs text-muted">البيانات محفوظة محليًا في هذا المتصفح</p>
      </aside>
    </>
  )
}
