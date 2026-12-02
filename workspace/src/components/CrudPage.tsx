import { useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Trash2, Pin, Check, Search, Inbox } from 'lucide-react'
import Modal from './Modal'
import { useCollection, type Item } from '../services/collection'
import { BTN, BTN2, INPUT, fmtDateTime } from '../services/utils'

export interface FieldDef { key: string; label: string; type: 'text' | 'textarea' | 'number' | 'select' | 'date' | 'checkbox'; options?: string[]; required?: boolean }
export interface FilterDef { label: string; test: (i: Item) => boolean }
interface Props {
  storeKey: string; fields: FieldDef[]; blank: () => Record<string, any>; titleKey: string; addLabel: string; noun: string
  filters?: FilterDef[]; summary?: (items: Item[]) => ReactNode; extra?: (i: Item) => ReactNode; doneKey?: string; pinKey?: string
}

export default function CrudPage(p: Props) {
  const { items, add, update, remove } = useCollection(p.storeKey)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [fi, setFi] = useState(0)
  const [form, setForm] = useState<Item | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toast, setToast] = useState('')
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2500) }

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items
      .filter((i) => (!p.filters || p.filters[fi].test(i)) && (!s || p.fields.some((f) => String(i[f.key] ?? '').toLowerCase().includes(s))))
      .sort((a, b) => Number(!!b[p.pinKey ?? '']) - Number(!!a[p.pinKey ?? '']))
  }, [items, q, fi, p.filters, p.fields, p.pinKey])

  const save = () => {
    if (!form) return
    const e: Record<string, string> = {}
    p.fields.forEach((f) => {
      const v = form[f.key]
      if (f.required && (v === undefined || String(v).trim() === '')) e[f.key] = 'هذا الحقل مطلوب'
      else if (f.type === 'number' && v !== '' && (isNaN(Number(v)) || Number(v) < 0)) e[f.key] = 'أدخل رقمًا صحيحًا (0 أو أكثر)'
    })
    setErrors(e)
    if (Object.keys(e).length) return
    const { id, ...data } = form
    p.fields.filter((f) => f.type === 'number').forEach((f) => { data[f.key] = Number(data[f.key] || 0) })
    id ? update(id, data) : add(data)
    flash(id ? 'تم حفظ التعديلات' : `تمت إضافة ${p.noun}`)
    setForm(null)
  }
  const open = (i?: Item) => { setErrors({}); setForm(i ? { ...i } : ({ ...p.blank() } as Item)) }

  return (
    <div className="space-y-4">
      {p.summary?.(items)}
      <div className="flex flex-wrap items-center gap-3">
        <button className={BTN} onClick={() => open()}><Plus size={16} /> {p.addLabel}</button>
        <div className="relative min-w-[200px] flex-1">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className={`${INPUT} ps-9`} placeholder="بحث..." value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
        </div>
      </div>
      {p.filters && (
        <div className="flex flex-wrap gap-2">
          {p.filters.map((f, i) => (
            <button key={f.label} onClick={() => setFi(i)} className={`rounded-full px-3 py-1 text-xs ${i === fi ? 'bg-gold text-white' : 'border border-line bg-surface text-muted'}`}>{f.label}</button>
          ))}
        </div>
      )}
      {toast && <p className="rounded-xl bg-gold/20 px-4 py-2 text-sm text-brand">{toast}</p>}

      {shown.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-10 text-center text-muted">
          <Inbox size={32} /><p>{items.length ? 'لا توجد نتائج مطابقة' : `لا توجد ${p.noun} بعد. ابدأ بإضافة أول سجل.`}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((i) => {
            const done = p.doneKey ? !!i[p.doneKey] : false
            return (
              <li key={i.id} className="card flex gap-3 p-4">
                {p.doneKey && (
                  <button onClick={() => update(i.id, { [p.doneKey!]: !done })} aria-label="إنجاز"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${done ? 'border-gold bg-gold text-white' : 'border-line'}`}>
                    {done && <Check size={14} />}
                  </button>
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <p className={`font-bold text-brand ${done ? 'line-through opacity-60' : ''}`}>{String(i[p.titleKey])}</p>
                  {p.fields.filter((f) => f.type === 'textarea' && i[f.key]).map((f) => (
                    <p key={f.key} className="whitespace-pre-line text-sm text-muted"><b className="text-ink">{f.label}: </b>{i[f.key]}</p>
                  ))}
                  <div className="flex flex-wrap gap-2 text-xs">
                    {p.fields.filter((f) => f.key !== p.titleKey && f.type !== 'textarea' && (f.type === 'checkbox' || i[f.key] !== '')).map((f) => (
                      <span key={f.key} className="rounded-full bg-rose/30 px-2 py-0.5 text-ink">{f.label}: {f.type === 'checkbox' ? (i[f.key] ? '✓' : '✗') : String(i[f.key])}</span>
                    ))}
                    {p.extra?.(i)}
                  </div>
                  <p className="text-xs text-muted">{fmtDateTime(i.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-start gap-1 text-muted">
                  {p.pinKey && <button onClick={() => update(i.id, { [p.pinKey!]: !i[p.pinKey!] })} aria-label="تثبيت" className={i[p.pinKey] ? 'text-gold' : ''}><Pin size={16} /></button>}
                  <button onClick={() => open(i)} aria-label="تعديل" className="p-1 hover:text-brand"><Pencil size={16} /></button>
                  <button onClick={() => { if (window.confirm('هل تريد حذف هذا السجل؟')) { remove(i.id); flash('تم الحذف') } }} aria-label="حذف" className="p-1 hover:text-red-600"><Trash2 size={16} /></button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {form && (
        <Modal title={form.id ? 'تعديل' : p.addLabel} onClose={() => setForm(null)}>
          <div className="space-y-3">
            {p.fields.map((f) => {
              const v = form[f.key]
              const set = (x: any) => setForm({ ...form, [f.key]: x })
              return (
                <label key={f.key} className="block text-sm">
                  <span className="mb-1 block text-muted">{f.label}{f.required && ' *'}</span>
                  {f.type === 'textarea' ? <textarea rows={3} className={INPUT} value={v ?? ''} onChange={(e) => set(e.target.value)} />
                    : f.type === 'select' ? <select className={INPUT} value={v} onChange={(e) => set(e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                    : f.type === 'checkbox' ? <input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} />
                    : <input type={f.type} min={f.type === 'number' ? 0 : undefined} className={INPUT} value={v ?? ''} onChange={(e) => set(e.target.value)} />}
                  {errors[f.key] && <span className="mt-1 block text-xs text-red-600">{errors[f.key]}</span>}
                </label>
              )
            })}
            <div className="flex justify-end gap-2 pt-2">
              <button className={BTN2} onClick={() => setForm(null)}>إلغاء</button>
              <button className={BTN} onClick={save}>حفظ</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
