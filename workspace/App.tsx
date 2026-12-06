import { Loader2 } from 'lucide-react'
import { Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import Layout from './components/Layout'
import { isConfigured } from './lib/supabase'
import Dashboard from './pages/Dashboard'
import Exports from './pages/Exports'
import Login from './pages/Login'
import Reports from './pages/Reports'
import SettingsPage from './pages/SettingsPage'
import { Closing, Inventory, Journal, Notes, Tasks } from './pages/records'

export default function App() {
  const { session, loading } = useAuth()
  // When Supabase is not configured the app keeps working locally (no login required).
  if (isConfigured) {
    if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="animate-spin text-gold" size={32} /></div>
    if (!session) return <Login />
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="exports" element={<Exports />} />
        <Route path="journal" element={<Journal />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="notes" element={<Notes />} />
        <Route path="closing" element={<Closing />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<p className="card p-10 text-center text-muted">الصفحة غير موجودة</p>} />
      </Route>
    </Routes>
  )
}
