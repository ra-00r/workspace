import { useState } from 'react'
import { useSettings } from '../settings'
import { storage } from '../services/storage'
import { BTN, INPUT } from '../services/utils'
import ConnectionTest from '../components/ConnectionTest'

export default function SettingsPage() {
  const { s, set } = useSettings()
  const [name, setName] = useState(s.name)
  const [role, setRole] = useState(s.role)
  const [msg, setMsg] = useState('')
  const saveProfile = () => {
    if (!name.trim()) return setMsg('الاسم مطلوب')
    set({ name: name.trim(), role: role.trim() }); setMsg('تم حفظ الملف الشخصي')
  }
  const clear = () => {
    if (window.confirm('سيتم حذف كل البيانات التجريبية والسجلات المحفوظة في هذا المتصفح. هل أنت متأكد؟')) {
      storage.clearData(); setMsg('تم مسح البيانات.')
    }
  }
  const pill = (on: boolean) => `rounded-xl border px-4 py-2 text-sm ${on ? 'border-gold bg-gold/20 text-brand' : 'border-line'}`
  return (
    <div className="max-w-2xl space-y-6">
      {msg && <p className="rounded-xl bg-gold/20 px-4 py-2 text-sm text-brand">{msg}</p>}
      <section className="card space-y-3 p-5">
        <h2 className="font-bold text-brand">الملف الشخصي</h2>
        <input className={INPUT} value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم" />
        <input className={INPUT} value={role} onChange={(e) => setRole(e.target.value)} placeholder="المسمى الوظيفي" />
        <button className={BTN} onClick={saveProfile}>حفظ</button>
      </section>
      <section className="card space-y-3 p-5">
        <h2 className="font-bold text-brand">المظهر واللغة والتقويم</h2>
        <div className="flex flex-wrap gap-2">
          <button className={pill(s.theme === 'light')} onClick={() => set({ theme: 'light' })}>فاتح</button>
          <button className={pill(s.theme === 'dark')} onClick={() => set({ theme: 'dark' })}>داكن</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={pill(s.lang === 'ar')} onClick={() => set({ lang: 'ar' })}>العربية</button>
          <button className={`${pill(false)} cursor-not-allowed opacity-50`} disabled>English (قريبًا)</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={pill(s.calendar === 'gregorian')} onClick={() => set({ calendar: 'gregorian' })}>ميلادي</button>
          <button className={pill(s.calendar === 'hijri')} onClick={() => set({ calendar: 'hijri' })}>هجري</button>
        </div>
      </section>
      <ConnectionTest />
      <section className="card space-y-3 p-5">
        <h2 className="font-bold text-brand">إدارة البيانات</h2>
        <p className="text-sm text-muted">البيانات محفوظة محليًا في هذا المتصفح فقط (localStorage) وليست في قاعدة بيانات.</p>
        <button className="rounded-xl bg-red-600 px-4 py-2 text-sm text-white" onClick={clear}>مسح البيانات التجريبية</button>
      </section>
    </div>
  )
}
