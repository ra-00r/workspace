import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { storage } from './services/storage'

export interface Settings { name: string; role: string; theme: 'light' | 'dark'; calendar: 'gregorian' | 'hijri'; lang: 'ar' | 'en' }
const DEFAULTS: Settings = { name: 'سارة', role: 'موظفة عمليات', theme: 'light', calendar: 'gregorian', lang: 'ar' }
const Ctx = createContext<{ s: Settings; set: (p: Partial<Settings>) => void }>({ s: DEFAULTS, set: () => {} })
export const useSettings = () => useContext(Ctx)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Settings>(() => ({ ...DEFAULTS, ...storage.read<Partial<Settings>>('settings', {}) }))
  useEffect(() => {
    storage.write('settings', s)
    document.documentElement.classList.toggle('dark', s.theme === 'dark')
  }, [s])
  return <Ctx.Provider value={{ s, set: (p) => setS((o) => ({ ...o, ...p })) }}>{children}</Ctx.Provider>
}
