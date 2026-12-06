import { useState } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { useAuth } from '../auth'
import { BTN, INPUT } from '../services/utils'

export default function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('أدخل بريدًا إلكترونيًا صحيحًا')
    if (password.length < 6) return setError('كلمة المرور 6 أحرف على الأقل')
    setError(''); setBusy(true)
    const err = await signIn(email.trim(), password)
    setBusy(false)
    if (err) setError(err)
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-white"><Sparkles size={20} /></div>
          <h1 className="text-xl font-bold text-brand">تسجيل الدخول إلى WorkSpace</h1>
        </div>
        <input type="email" dir="ltr" className={INPUT} placeholder="البريد الإلكتروني" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <input type="password" dir="ltr" className={INPUT} placeholder="كلمة المرور" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className={`${BTN} w-full`} disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : 'دخول'}</button>
      </form>
    </div>
  )
}
