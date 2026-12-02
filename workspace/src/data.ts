import { LayoutDashboard, ListChecks, FileSpreadsheet, BookOpenText, ClipboardList, Lightbulb, CalendarCheck, BarChart3, Settings } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const navItems: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'لوحة التحكم', icon: LayoutDashboard },
  { to: '/tasks', label: 'المهام اليومية', icon: ListChecks },
  { to: '/exports', label: 'ملفات Excel', icon: FileSpreadsheet },
  { to: '/journal', label: 'سجل العمل', icon: BookOpenText },
  { to: '/inventory', label: 'جرد المخزون', icon: ClipboardList },
  { to: '/notes', label: 'الملاحظات والأفكار', icon: Lightbulb },
  { to: '/closing', label: 'الإغلاق اليومي', icon: CalendarCheck },
  { to: '/reports', label: 'التقارير والسجل', icon: BarChart3 },
  { to: '/settings', label: 'الإعدادات', icon: Settings }
]
