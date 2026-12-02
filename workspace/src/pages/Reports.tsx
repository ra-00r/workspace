import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useCollection } from '../services/collection'
import { useSettings } from '../settings'
import { BTN, BTN2, INPUT, auditState, dayStr, today } from '../services/utils'

export default function Reports() {
  const { s } = useSettings()
  const tasks = useCollection('tasks').items
  const closing = useCollection('closing').items
  const imports = useCollection('imports').items
  const inv = useCollection('inventory').items
  const [from, setFrom] = useState(dayStr(6))
  const [to, setTo] = useState(today())
  const preset = (n: number) => { setFrom(dayStr(n - 1)); setTo(today()) }

  const days: string[] = []
  for (let t = new Date(from + 'T00:00:00Z').getTime(), end = new Date(to + 'T00:00:00Z').getTime(); t <= end && days.length < 92; t += 864e5) days.push(new Date(t).toISOString().slice(0, 10))
  const rows = days.map((d) => ({
    date: d,
    tasks: tasks.filter((x) => x.done && x.due === d).length,
    orders: closing.filter((x) => x.date === d).reduce((a, x) => a + Number(x.orders || 0), 0),
    imports: imports.filter((x) => x.date.slice(0, 10) === d).length
  }))
  const sum = (k: 'tasks' | 'orders' | 'imports') => rows.reduce((a, r) => a + r[k], 0)
  const audits = inv.filter((x) => x.date >= from && x.date <= to)
  const au = (st: string) => audits.filter((x) => auditState(x) === st).length

  const exportCsv = () => {
    const csv = ['التاريخ,المهام المكتملة,الطلبات المعالجة,ملفات Excel', ...rows.map((r) => `${r.date},${r.tasks},${r.orders},${r.imports}`)].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `report-${from}_${to}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const dark = s.theme === 'dark'
  const axis = dark ? '#A99590' : '#8C726D'
  const stats = [['المهام المكتملة', sum('tasks')], ['الطلبات المعالجة', sum('orders')], ['استيرادات Excel', sum('imports')], ['أصناف الجرد', audits.length]]

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-end gap-3 p-4 print:hidden">
        {[['يومي', 1], ['أسبوعي', 7], ['شهري', 30]].map(([l, n]) => <button key={l} className={BTN2} onClick={() => preset(Number(n))}>{l}</button>)}
        <label className="text-xs text-muted">من<input type="date" className={INPUT} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-xs text-muted">إلى<input type="date" className={INPUT} value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <div className="ms-auto flex gap-2">
          <button className={BTN} onClick={exportCsv} disabled={!rows.length}><Download size={16} /> تصدير CSV</button>
          <button className={BTN2} onClick={() => window.print()}><Printer size={16} /> طباعة</button>
        </div>
      </div>
      {from > to ? <p className="card p-6 text-center text-red-600">تاريخ البداية بعد تاريخ النهاية.</p> : (
        <>
          <p className="text-sm text-muted">تقرير الفترة من {from} إلى {to}</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map(([l, v]) => <div key={l} className="card p-4 text-center"><p className="text-2xl font-bold text-brand">{v}</p><p className="text-xs text-muted">{l}</p></div>)}
          </div>
          <div className="card p-5">
            <h2 className="mb-3 font-bold text-brand">الإنتاجية اليومية</h2>
            <div dir="ltr" className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows.map((r) => ({ ...r, date: r.date.slice(5) }))} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={dark ? 'rgba(199,166,111,0.15)' : 'rgba(116,83,78,0.12)'} vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: axis, fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fill: axis, fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }} /><Legend />
                  <Bar dataKey="tasks" name="مهام" fill={dark ? '#C7A66F' : '#B99A67'} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="orders" name="طلبات" fill={dark ? '#B99086' : '#D8B9B0'} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card p-5 text-sm">
            <h2 className="mb-2 font-bold text-brand">ملخص الجرد</h2>
            {audits.length ? <p>{new Set(audits.map((a) => a.audit)).size} عملية جرد · مطابق {au('مطابق')} · نقص {au('نقص')} · زيادة {au('زيادة')}</p> : <p className="text-muted">لا توجد عمليات جرد في هذه الفترة.</p>}
          </div>
        </>
      )}
    </div>
  )
}
