import { useEffect, useState } from 'react'
import { storage } from './storage'
import { SEEDS } from './seed'
import { uid } from './utils'

export type Item = { id: string; createdAt: string; [k: string]: any }

export function useCollection(key: string) {
  const [items, setItems] = useState<Item[]>(() => storage.read<Item[]>(key, SEEDS[key] ?? []))
  useEffect(() => { storage.write(key, items) }, [key, items])
  const add = (d: Record<string, any>) => setItems((p) => [{ createdAt: new Date().toISOString(), ...d, id: uid() }, ...p])
  const update = (id: string, d: Record<string, any>) => setItems((p) => p.map((x) => (x.id === id ? { ...x, ...d } : x)))
  const remove = (id: string) => setItems((p) => p.filter((x) => x.id !== id))
  return { items, add, update, remove }
}
