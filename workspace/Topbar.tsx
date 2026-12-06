import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, Moon, Sun, Bell, Search, LogOut } from 'lucide-react'
import { useSettings } from '../settings'
import { useAuth } from '../auth'
import { isConfigured } from '../lib/supabase'
import { storage } from '../services/storage'
import { SEEDS } from '../services/seed'
import { today } from '../services/utils'
import type { Item } from '../services/collection'

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const { s, set } = useSettings()
  const { session, signOut } = useAuth()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [notes, setNotes] = useState<string[] | null>(null)

  const toggleNotes = () => {
    if (notes) return setNotes(null)
    const tasks = storage.read<Item[]>('tasks', SEEDS.tasks)
    const closing = storage.read<Item[]>('closing', SEEDS.closing)
    const late = tasks.filter((t) => !t.done && t.due < today()).length
    setNotes([late ? `لديك ${late} مهمة متأخرة` : '', closing.some((c) => c.date === today()) ? '' : 'لم يتم تسجيل إغلاق اليوم بعد'].filter(Boolean))
  }
  const search = (e: React.FormEvent) => {
    e.preventDefault()
    const target = ['/', '/exports', '/reports', '/settings'].includes(pathname) ? '/tasks' : pathname
    nav(`${target}?q=${encodeURIComponent(q.trim())}`)
  }
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-bg/80 px-4 py-3 backdrop-blur md:px-8 print:hidden">
      <button className="rounded-xl p-2 text-brand hover:bg-rose/30 lg:hidden" onClick={onMenu} aria-label="القائمة"><Menu size={22} /></button>
      <form onSubmit={search} className="relative hidden max-w-sm flex-1 sm:block">
        <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في الصفحة الحالية..."
          className="w-full rounded-xl border border-line bg-surface py-2 pe-3 ps-9 text-sm outline-none placeholder:text-muted focus:border-gold" />
      </form>
      <div className="relative ms-auto flex items-center gap-2">
        <button onClick={toggleNotes} className="rounded-xl border border-line bg-surface p-2 text-brand hover:border-gold" aria-label="الإشعارات"><Bell size={18} /></button>
        {notes && (
          <div className="card absolute end-0 top-12 z-30 w-64 p-3 text-sm">
            {notes.length ? notes.map((n) => <p key={n} className="border-b border-line py-2 last:border-0">{n}</p>) : <p className="py-2 text-muted">لا توجد إشعارات جديدة</p>}
          </div>
        )}
        <button onClick={() => set({ theme: s.theme === 'dark' ? 'light' : 'dark' })} className="rounded-xl border border-line bg-surface p-2 text-brand hover:border-gold" aria-label="تبديل السمة">
          {s.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {isConfigured && session && (
          <button onClick={signOut} className="rounded-xl border border-line bg-surface p-2 text-brand hover:border-gold" aria-label="تسجيل الخروج" title="تسجيل الخروج"><LogOut size={18} /></button>
        )}
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose text-sm font-bold text-white">{s.name.slice(0, 1)}</div>
      </div>
    </header>
  )
}
