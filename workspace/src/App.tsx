import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Exports from './pages/Exports'
import Reports from './pages/Reports'
import SettingsPage from './pages/SettingsPage'
import { Closing, Inventory, Journal, Notes, Tasks } from './pages/records'

export default function App() {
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
