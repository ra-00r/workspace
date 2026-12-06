import { useState } from 'react'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { supabase, isConfigured } from '../lib/supabase'
import { BTN, INPUT } from '../services/utils'

type Step = { label: string; ok: boolean; detail: string }

export default function ConnectionTest() {
  const [table, setTable] = useState('tasks') // change to a table name that exists in your schema.sql
  const [steps, setSteps] = useState<Step[]>([])
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    const out: Step[] = [{ label: 'متغيرات البيئة (.env.local)', ok: isConfigured, detail: isConfigured ? 'تم العثور على URL والمفتاح' : 'VITE_SUPABASE_URL أو المفتاح مفقود' }]
    if (supabase) {
      const { data, error } = await supabase.auth.getSession()
      out.push({ label: 'المصادقة (Auth)', ok: !error, detail: error ? error.message : data.session ? `مسجّل الدخول: ${data.session.user.email}` : 'الاتصال سليم، لا توجد جلسة دخول' })
      const r = await supabase.from(table).select('*', { count: 'exact', head: true })
      const hint = r.error?.code === '42P01' || /does not exist|schema cache/i.test(r.error?.message ?? '')
        ? 'الجدول غير موجود بهذا الاسم، عدّل اسم الجدول'
        : r.error?.code === '42501' ? 'رُفض الوصول: راجع سياسات RLS أو سجّل الدخول' : (r.error?.message ?? '')
      out.push({ label: `قاعدة البيانات (جدول ${table})`, ok: !r.error, detail: r.error ? hint : `القراءة ناجحة، عدد السجلات المرئية لك: ${r.count ?? 0}` })
    }
    setSteps(out); setBusy(false)
  }

  return (
    <section className="card space-y-3 p-5">
      <h2 className="font-bold text-brand">اختبار الاتصال بـ Supabase</h2>
      <div className="flex gap-2">
        <input dir="ltr" className={INPUT} value={table} onChange={(e) => setTable(e.target.value.trim())} aria-label="اسم الجدول" />
        <button className={BTN} onClick={run} disabled={busy || !table}>{busy ? <Loader2 size={16} className="animate-spin" /> : 'اختبار'}</button>
      </div>
      <ul className="space-y-2 text-sm">
        {steps.map((s) => (
          <li key={s.label} className="flex items-start gap-2">
            {s.ok ? <CheckCircle2 size={18} className="shrink-0 text-gold" /> : <XCircle size={18} className="shrink-0 text-red-600" />}
            <span><b>{s.label}:</b> <span className="text-muted">{s.detail}</span></span>
          </li>
        ))}
      </ul>
    </section>
  )
}
