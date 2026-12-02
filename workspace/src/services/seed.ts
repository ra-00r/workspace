import type { Item } from './collection'
import { dayStr, today } from './utils'
const S = (p: string, a: Record<string, any>[]): Item[] =>
  a.map((x, i) => ({ id: `${p}${i}`, createdAt: new Date(Date.now() - i * 5 * 36e5).toISOString(), ...x }))
export const SEEDS: Record<string, Item[]> = {
  tasks: S('t', [
    { title: 'مراجعة الطلبات المتأخرة', description: 'التأكد من حالة الطلبات المعلقة', category: 'طلبات', priority: 'عالية', due: today(), done: true },
    { title: 'طباعة فواتير اليوم', description: '', category: 'طلبات', priority: 'متوسطة', due: today(), done: false },
    { title: 'جرد رف العطور', description: 'مقارنة الكميات الفعلية بالمسجلة', category: 'مخزون', priority: 'متوسطة', due: dayStr(-1), done: false },
    { title: 'تحديث تقرير الأسبوع', description: '', category: 'إدارية', priority: 'منخفضة', due: dayStr(1), done: true }
  ]),
  journal: S('j', [{ title: 'يوم مزدحم بالطلبات', completed: 'معالجة 120 طلبًا وطباعة الفواتير', problems: 'تأخر تحميل الملف', solutions: 'إعادة التصدير', learned: 'تقسيم الملفات الكبيرة أسرع', notes: '' }]),
  inventory: S('i', [
    { audit: 'جرد رف A3', date: today(), product: 'عطر الورد 50مل', expected: 24, actual: 24, note: '' },
    { audit: 'جرد رف A3', date: today(), product: 'كريم ترطيب', expected: 40, actual: 37, note: 'علب تالفة' },
    { audit: 'جرد رف A3', date: today(), product: 'أحمر شفاه 04', expected: 15, actual: 16, note: '' }
  ]),
  notes: S('n', [
    { title: 'ترتيب منتجات العناية بالبشرة', body: 'فكرة: تجميعها حسب النوع', category: 'أفكار', pinned: true },
    { title: 'سؤال عن مدة الشحن', body: 'التأكد من المدة للمدن البعيدة', category: 'أسئلة', pinned: false }
  ]),
  closing: S('c', [{ date: dayStr(1), orders: 118, invoices: 110, labels: 108, excelExported: true, inventoryReviewed: true, auditCompleted: false, notes: '' }]),
  imports: S('m', [{ fileName: 'orders-week.xlsx', date: new Date(Date.now() - 864e5).toISOString(), total: 130, valid: 126, newCount: 120, duplicates: 6, status: 'معتمد' }])
}
