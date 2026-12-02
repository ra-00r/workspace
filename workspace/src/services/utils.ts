import type { Item } from './collection'
const off = () => new Date().getTimezoneOffset() * 60000
export const dayStr = (n = 0) => new Date(Date.now() - off() - n * 864e5).toISOString().slice(0, 10)
export const today = () => dayStr(0)
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
export const auditDiff = (i: Item) => Number(i.actual) - Number(i.expected)
export const auditState = (i: Item) => { const d = auditDiff(i); return d === 0 ? 'مطابق' : d < 0 ? 'نقص' : 'زيادة' }
export const BTN = 'inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50'
export const BTN2 = 'inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-brand transition hover:border-gold'
export const INPUT = 'w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-gold'
