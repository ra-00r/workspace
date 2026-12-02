import CrudPage, { type FieldDef } from '../components/CrudPage'
import type { Item } from '../services/collection'
import { auditDiff, auditState, dayStr, today } from '../services/utils'

const recent = (n: number) => (i: Item) => i.createdAt.slice(0, 10) >= dayStr(n - 1)
const Bar = ({ value, label }: { value: number; label: string }) => (
  <div className="card p-4">
    <div className="mb-2 flex justify-between text-sm"><span>{label}</span><span className="font-bold text-brand">{value}%</span></div>
    <div className="h-2 overflow-hidden rounded-full bg-rose/30"><div className="h-full bg-gold transition-all" style={{ width: `${value}%` }} /></div>
  </div>
)
const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="card p-4 text-center"><p className="text-2xl font-bold text-brand">{value}</p><p className="text-xs text-muted">{label}</p></div>
)

export const Tasks = () => (
  <CrudPage storeKey="tasks" noun="مهام" addLabel="مهمة جديدة" titleKey="title" doneKey="done"
    blank={() => ({ title: '', description: '', category: 'عمل', priority: 'متوسطة', due: today(), done: false })}
    fields={[
      { key: 'title', label: 'عنوان المهمة', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea' },
      { key: 'category', label: 'التصنيف', type: 'select', options: ['عمل', 'طلبات', 'مخزون', 'إدارية', 'أخرى'] },
      { key: 'priority', label: 'الأولوية', type: 'select', options: ['عالية', 'متوسطة', 'منخفضة'] },
      { key: 'due', label: 'تاريخ الاستحقاق', type: 'date', required: true }
    ] as FieldDef[]}
    filters={[
      { label: 'الكل', test: () => true },
      { label: 'اليوم', test: (i) => i.due === today() },
      { label: 'هذا الأسبوع', test: (i) => i.due >= today() && i.due <= dayStr(-6) },
      { label: 'قيد التنفيذ', test: (i) => !i.done },
      { label: 'مكتملة', test: (i) => !!i.done }
    ]}
    summary={(items) => {
      const t = items.filter((i) => i.due === today())
      const pct = (a: Item[]) => (a.length ? Math.round((a.filter((i) => i.done).length / a.length) * 100) : 0)
      return <div className="grid gap-3 sm:grid-cols-2"><Bar label="تقدم اليوم" value={pct(t)} /><Bar label="التقدم الكلي" value={pct(items)} /></div>
    }} />
)

const longText = (key: string, label: string): FieldDef => ({ key, label, type: 'textarea' })
export const Journal = () => (
  <CrudPage storeKey="journal" noun="مدخلات" addLabel="مدخل جديد" titleKey="title"
    blank={() => ({ title: '', completed: '', problems: '', solutions: '', learned: '', notes: '' })}
    fields={[{ key: 'title', label: 'ملخص اليوم', type: 'text', required: true }, longText('completed', 'العمل المنجز'), longText('problems', 'المشاكل'), longText('solutions', 'الحلول'), longText('learned', 'ما تعلمته'), longText('notes', 'ملاحظات')]}
    filters={[{ label: 'الكل', test: () => true }, { label: 'اليوم', test: recent(1) }, { label: 'هذا الأسبوع', test: recent(7) }]} />
)

export const Inventory = () => (
  <CrudPage storeKey="inventory" noun="سجلات جرد" addLabel="إضافة صنف للجرد" titleKey="product"
    blank={() => ({ audit: '', date: today(), product: '', expected: '', actual: '', note: '' })}
    fields={[
      { key: 'audit', label: 'اسم الجرد', type: 'text', required: true },
      { key: 'date', label: 'التاريخ', type: 'date', required: true },
      { key: 'product', label: 'اسم المنتج أو كوده', type: 'text', required: true },
      { key: 'expected', label: 'الكمية المتوقعة', type: 'number', required: true },
      { key: 'actual', label: 'الكمية الفعلية', type: 'number', required: true },
      { key: 'note', label: 'ملاحظات الفروقات', type: 'textarea' }
    ]}
    filters={['الكل', 'مطابق', 'نقص', 'زيادة'].map((l) => ({ label: l, test: (i: Item) => l === 'الكل' || auditState(i) === l }))}
    extra={(i) => <span className="rounded-full bg-gold/20 px-2 py-0.5 text-brand">{auditState(i)} ({auditDiff(i) > 0 ? '+' : ''}{auditDiff(i)})</span>}
    summary={(items) => (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="أصناف مطابقة" value={items.filter((i) => auditState(i) === 'مطابق').length} />
          <Stat label="أصناف بها نقص" value={items.filter((i) => auditState(i) === 'نقص').length} />
          <Stat label="أصناف بها زيادة" value={items.filter((i) => auditState(i) === 'زيادة').length} />
          <Stat label="عدد عمليات الجرد" value={new Set(items.map((i) => i.audit)).size} />
        </div>
        <p className="text-xs text-muted">هذا سجل مستقل للمراجعة فقط، ولا يعدّل مخزون سلة.</p>
      </div>
    )} />
)

export const Notes = () => (
  <CrudPage storeKey="notes" noun="ملاحظات" addLabel="ملاحظة جديدة" titleKey="title" pinKey="pinned"
    blank={() => ({ title: '', body: '', category: 'أفكار', pinned: false })}
    fields={[
      { key: 'title', label: 'العنوان', type: 'text', required: true },
      { key: 'body', label: 'المحتوى', type: 'textarea', required: true },
      { key: 'category', label: 'التصنيف', type: 'select', options: ['أفكار', 'مشاكل', 'تذكيرات', 'أسئلة'] },
      { key: 'pinned', label: 'تثبيت', type: 'checkbox' }
    ]}
    filters={['الكل', 'أفكار', 'مشاكل', 'تذكيرات', 'أسئلة'].map((l) => ({ label: l, test: (i: Item) => l === 'الكل' || i.category === l }))} />
)

const closed = (i: Item) => i.excelExported && i.inventoryReviewed && i.auditCompleted
export const Closing = () => (
  <CrudPage storeKey="closing" noun="سجلات إغلاق" addLabel="إغلاق يوم جديد" titleKey="date"
    blank={() => ({ date: today(), orders: '', invoices: '', labels: '', excelExported: false, inventoryReviewed: false, auditCompleted: false, notes: '' })}
    fields={[
      { key: 'date', label: 'التاريخ', type: 'date', required: true },
      { key: 'orders', label: 'عدد الطلبات المعالجة', type: 'number', required: true },
      { key: 'invoices', label: 'عدد الفواتير المطبوعة', type: 'number', required: true },
      { key: 'labels', label: 'عدد بوالص الشحن المطبوعة', type: 'number', required: true },
      { key: 'excelExported', label: 'تم تصدير ملف Excel', type: 'checkbox' },
      { key: 'inventoryReviewed', label: 'تمت مراجعة المخزون', type: 'checkbox' },
      { key: 'auditCompleted', label: 'اكتمل الجرد', type: 'checkbox' },
      { key: 'notes', label: 'مشاكل أو ملاحظات', type: 'textarea' }
    ]}
    filters={[{ label: 'الكل', test: () => true }, { label: 'مكتمل', test: closed }, { label: 'غير مكتمل', test: (i) => !closed(i) }]}
    extra={(i) => <span className="rounded-full bg-gold/20 px-2 py-0.5 text-brand">{closed(i) ? 'اليوم مكتمل' : 'غير مكتمل'}</span>} />
)
