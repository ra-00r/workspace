// Data layer: swap these functions (and useCollection) for Supabase later.
const P = 'workspace:'
export const COLLECTIONS = ['tasks', 'journal', 'inventory', 'notes', 'closing', 'imports', 'orderNumbers']
export const storage = {
  read<T>(key: string, fallback: T): T {
    try { const v = localStorage.getItem(P + key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
  },
  write(key: string, value: unknown) {
    try { localStorage.setItem(P + key, JSON.stringify(value)) } catch { /* storage full or blocked */ }
  },
  clearData() { COLLECTIONS.forEach((k) => storage.write(k, [])) }
}
