import { Link } from 'react-router-dom'
import { Plus, Upload, NotebookPen, ClipboardList, CheckCircle2, Hash, Printer, Package } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useCollection } from '../services/collection'
import { useSettings } from '../settings'
import { auditState, dayStr, fmtDateTime, today } from '../services/utils'

const actions = [
  { to: '/tasks', label: 'مهمة جديدة', icon: Plus },
  { to: '/exports', label: 'رفع ملف Excel', icon: Upload },
  { to: '/journal', label: 'تسجيل في السجل', icon: NotebookPen },
  { to: '/inventory', label: 'بدء جرد', icon: ClipboardList }
]

export default function Dashboard() {
  const { s } = useSettings()
  const tasks = useCollection('tasks').items
  const closing = useCollection('closing').items
  const inv = useCollection('inventory').items
  const journal = useCollection('journal').items
  const notes = useCollection('notes').items
  const imports = useCollection('imports').items

  const t = today()
  const todays = tasks.filter((x) => x.due === t)
  const doneToday = todays.filter((x) => x.done).length
  const pct = todays.length ? Math.round((doneToday / todays.length) * 100) : 0
  const c = closing.find((x) => x.date === t)
  const latest = [...inv].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const last = latest ? inv.filter((x) => x.audit === latest.audit) : []
  const count = (st: string) => last.filter((x) => auditState(x) === st).length

  const week = Array.from({ length: 7 }, (_, k) => {
    const d = dayStr(6 - k)
    return { day: new Intl.DateTimeFormat('ar', { weekday: 'short' }).format(new Date(d + 'T12:00:00')), tasks: tasks.filter((x) => x.done && x.due === d).length }
  })
  const recent = [
    ...tasks.map((x) => ({ id: x.id, text: `مهمة: ${x.title}`, at: x.createdAt })),
    ...journal.map((x) => ({ id: x.id, text: `سجل العمل: ${x.title}`, at: x.createdAt })),
    ...notes.map((x) => ({ id: x.id, text: `ملاحظة: ${x.title}`, at: x.createdAt })),
    ...imports.map((x) => ({ id: x.id, text: `استيراد: ${x.fileName}`, at: x.createdAt }))
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6)

  const dark = s.theme === 'dark'
  const grid = dark ? 'rgba(199,166,111,0.15)' : 'rgba(116,83,78,0.12)'
  const axis = dark ? '#A99590' : '#8C726D'
  const date = new Intl.DateTimeFormat(`ar-SA-u-ca-${s.calendar === 'hijri' ? 'islamic-umalqura' : 'gregory'}`, { dateStyle: 'full' }).format(new Date())
  const cards = [
    { label: 'مهام اليوم المكتملة', value: `${doneToday}/${todays.length}`, icon: CheckCircle2 },
    { label: 'طلبات معالجة اليوم', value: c?.orders ?? 0, icon: Hash },
    { label: 'فواتير مطبوعة', value: c?.invoices ?? 0, icon: Printer },
    { label: 'بوالص شحن مطبوعة', value: c?.labels ?? 0, icon: Printer },
    { label: latest ? `آخر جرد: ${latest.audit}` : 'حالة المخزون', value: latest ? `${count('مطابق')} مطابق · ${count('نقص')} نقص · ${count('زيادة')} زيادة` : 'لا يوجد جرد', icon: Package }
  ]

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <p className="text-sm text-muted">{date}</p>
        <h2 className="mt-1 text-2xl font-bold text-brand">أهلًا بعودتك، {s.name} ✨</h2>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-rose/30"><div className="h-full bg-gold transition-all" style={{ width: `${pct}%` }} /></div>
          <span className="text-sm font-bold text-brand">{pct}%</span>
        </div>
        <p className="mt-1 text-xs text-muted">التقدم اليومي في المهام</p>
      </section>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose/40 text-gold"><Icon size={20} /></div>
            <p className="text-xl font-bold text-brand">{value}</p>
            <p className="mt-1 text-xs text-muted">{label}</p>
          </div>
        ))}
      </section>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {actions.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="card flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium text-brand transition hover:border-gold hover:shadow-md">
            <Icon size={18} className="text-gold" /> {label}
          </Link>
        ))}
      </section>
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-3">
          <h2 className="mb-4 font-bold text-brand">الإنتاجية الأسبوعية (مهام مكتملة)</h2>
          <div dir="ltr" className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={week} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: axis, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: axis, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: grid }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }} />
                <Bar dataKey="tasks" name="مهام" fill={dark ? '#C7A66F' : '#B99A67'} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold text-brand">آخر النشاطات</h2>
          {recent.length === 0 ? <p className="text-sm text-muted">لا توجد نشاطات بعد.</p> : (
            <ul className="space-y-3">
              {recent.map((r) => <li key={r.id} className="border-b border-line pb-2 last:border-0"><p className="truncate text-sm">{r.text}</p><p className="text-xs text-muted">{fmtDateTime(r.at)}</p></li>)}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
