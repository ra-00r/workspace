import { useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { Upload, ShieldCheck, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'
import { useCollection } from '../services/collection'
import { storage } from '../services/storage'
import { BTN, INPUT } from '../services/utils'

const NAMES = ['رقمالطلب', 'رقمالطلبية', 'رقمالطلبيه', 'orderid', 'ordernumber', 'orderno', 'ordernum', 'order']
const norm = (s: unknown) => String(s ?? '').toLowerCase().replace(/[\s_\-.:#]/g, '')
const detect = (hdr: unknown[]) => hdr.findIndex((h) => NAMES.includes(norm(h)))

export default function Exports() {
  const imports = useCollection('imports')
  const [file, setFile] = useState('')
  const [sheets, setSheets] = useState<Record<string, unknown[][]>>({})
  const [sheet, setSheet] = useState('')
  const [col, setCol] = useState(-1)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const reset = () => { setFile(''); setSheets({}); setSheet(''); setCol(-1) }
  const pick = (name: string, all: Record<string, unknown[][]>) => { setSheet(name); setCol(detect(all[name][0] ?? [])) }

  const load = async (f: File) => {
    setError(''); setDone('')
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) return setError('صيغة غير مدعومة. ارفع ملف XLSX أو XLS أو CSV.')
    setBusy(true)
    try {
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', codepage: 65001 })
      if (!wb.SheetNames.length) throw new Error('empty')
      const out: Record<string, unknown[][]> = {}
      wb.SheetNames.forEach((n) => { out[n] = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[n], { header: 1, blankrows: false, defval: '' }) })
      setFile(f.name); setSheets(out); pick(wb.SheetNames[0], out)
    } catch { reset(); setError('تعذّرت قراءة الملف. تأكد أنه ملف جدول سليم.') }
    finally { setBusy(false) }
  }

  const rows = sheets[sheet] ?? []
  const header = rows[0] ?? []
  const dataRows = rows.slice(1).filter((r) => r.some((c) => String(c).trim() !== ''))
  const prev = useMemo(() => new Set(storage.read<string[]>('orderNumbers', [])), [done])

  let stat: { total: number; valid: number; fresh: string[]; dups: number; inFile: number; old: number } | null = null
  if (col >= 0) {
    const seen = new Set<string>(); const fresh: string[] = []
    let valid = 0, inFile = 0, old = 0
    dataRows.forEach((r) => {
      const v = String(r[col] ?? '').trim()
      if (!v) return
      valid++
      if (seen.has(v)) { inFile++; return }
      seen.add(v)
      if (prev.has(v)) old++; else fresh.push(v)
    })
    stat = { total: dataRows.length, valid, fresh, dups: inFile + old, inFile, old }
  }

  const confirm = () => {
    if (!stat || !stat.fresh.length) return
    storage.write('orderNumbers', [...prev, ...stat.fresh])
    imports.add({ fileName: file, date: new Date().toISOString(), total: stat.total, valid: stat.valid, newCount: stat.fresh.length, duplicates: stat.dups, status: 'معتمد' })
    setDone(`تم اعتماد ${stat.fresh.length} رقم طلب جديد وحفظ الإنجاز.`)
    reset()
  }

  const history = imports.items.filter((i) => (!q || i.fileName.toLowerCase().includes(q.toLowerCase())) && (!from || i.date.slice(0, 10) >= from) && (!to || i.date.slice(0, 10) <= to))

  return (
    <div className="space-y-6">
      <div className="card flex items-start gap-3 p-4 text-sm text-muted">
        <ShieldCheck className="shrink-0 text-gold" size={20} />
        <p>تتم قراءة الملف داخل متصفحك فقط ولا يُرفع إلى أي خادم. يُحفظ رقم الطلب فقط، ولا تُخزَّن أسماء العملاء أو الهواتف أو العناوين أو بيانات الدفع.</p>
      </div>

      <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) load(f) }}
        className="card flex cursor-pointer flex-col items-center gap-2 border-dashed p-10 text-center text-muted hover:border-gold">
        {busy ? <Loader2 className="animate-spin text-gold" size={32} /> : <Upload className="text-gold" size={32} />}
        <span>{busy ? 'جارٍ قراءة الملف...' : 'اسحب الملف هنا أو اضغط للاختيار (XLSX, XLS, CSV)'}</span>
        <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) load(f); e.target.value = '' }} />
      </label>

      {error && <p className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-600"><AlertTriangle size={16} /> {error}</p>}
      {done && <p className="flex items-center gap-2 rounded-xl bg-gold/20 px-4 py-2 text-sm text-brand"><CheckCircle2 size={16} /> {done}</p>}

      {file && (
        <section className="card space-y-4 p-5">
          <p className="font-bold text-brand">{file}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm"><span className="mb-1 block text-muted">ورقة العمل</span>
              <select className={INPUT} value={sheet} onChange={(e) => pick(e.target.value, sheets)}>{Object.keys(sheets).map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="text-sm"><span className="mb-1 block text-muted">عمود رقم الطلب</span>
              <select className={INPUT} value={col} onChange={(e) => setCol(Number(e.target.value))}>
                <option value={-1}>اختر العمود...</option>
                {header.map((h, i) => <option key={i} value={i}>{String(h) || `عمود ${i + 1}`}</option>)}</select></label>
          </div>
          {col < 0 && <p className="text-sm text-amber-700">لم يُكتشف عمود رقم الطلب تلقائيًا، اختره يدويًا.</p>}
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm">
              <thead className="bg-rose/30"><tr>{header.map((h, i) => <th key={i} className="whitespace-nowrap p-2 text-start">{String(h)}</th>)}</tr></thead>
              <tbody>{dataRows.slice(0, 5).map((r, ri) => <tr key={ri} className="border-t border-line">{header.map((_, i) => <td key={i} className={`whitespace-nowrap p-2 ${i === col ? 'bg-gold/20 font-bold' : ''}`}>{String(r[i] ?? '')}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {stat && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[['إجمالي الصفوف', stat.total], ['طلبات صالحة', stat.valid], ['طلبات جديدة', stat.fresh.length], ['مكررة', stat.dups]].map(([l, v]) => (
                  <div key={l} className="rounded-xl bg-rose/20 p-3 text-center"><p className="text-2xl font-bold text-brand">{v}</p><p className="text-xs text-muted">{l}</p></div>
                ))}
              </div>
              <p className="text-xs text-muted">مكررة داخل الملف: {stat.inFile} · مكررة مع استيرادات سابقة: {stat.old}</p>
              <div className="flex gap-2">
                <button className={BTN} disabled={!stat.fresh.length} onClick={confirm}>اعتماد وحفظ الإنجاز</button>
                <button className="rounded-xl border border-line px-4 py-2 text-sm" onClick={reset}>إلغاء</button>
              </div>
              {!stat.fresh.length && <p className="text-xs text-muted">لا توجد أرقام جديدة لاعتمادها.</p>}
            </>
          )}
        </section>
      )}

      <section className="card space-y-3 p-5">
        <h2 className="font-bold text-brand">سجل الاستيراد</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <input className={INPUT} placeholder="بحث باسم الملف" value={q} onChange={(e) => setQ(e.target.value)} />
          <input type="date" className={INPUT} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="من تاريخ" />
          <input type="date" className={INPUT} value={to} onChange={(e) => setTo(e.target.value)} aria-label="إلى تاريخ" />
        </div>
        {history.length === 0 ? <p className="py-6 text-center text-sm text-muted">لا توجد عمليات استيراد مطابقة.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-muted"><tr>{['اسم الملف', 'التاريخ', 'الطلبات الجديدة', 'المكررة', 'الحالة'].map((h) => <th key={h} className="p-2 text-start font-medium">{h}</th>)}</tr></thead>
              <tbody>{history.map((i) => <tr key={i.id} className="border-t border-line"><td className="p-2">{i.fileName}</td><td className="p-2">{i.date.slice(0, 10)}</td><td className="p-2">{i.newCount}</td><td className="p-2">{i.duplicates}</td><td className="p-2">{i.status}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
