import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const paths = {
  logo: 'M4 7.5 12 3l8 4.5-8 4.5-8-4.5ZM4 12l8 4.5 8-4.5M4 16.5l8 4.5 8-4.5',
  overview: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  sales: 'M3 4h2l2.5 11h11l2-8H6M9 20h.01M18 20h.01',
  inventory: 'M3 7l9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4v4',
  finance: 'M19 8V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6m18 6h-5a2 2 0 0 0 0 4h5m-5-2h.01',
  employees: 'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM21 21v-2a4 4 0 0 0-3-3.9M17 3.2a4 4 0 0 1 0 7.6',
  settings: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM10 2h4l.7 2.5 2 .9L19 4l2 3-1.7 2 .3 2.2L22 13l-1.5 3.5-2.6-.2-1.6 1.5-.3 2.7-4 1-1.4-2.2-2.2-.5-2.1 1.5L3.5 17l1.3-2.2-.5-2.2L2 11l1-4 2.6-.1L7.3 5l.1-2 2.6-1Z',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  calendar: 'M8 3v4m8-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  trend: 'm3 17 6-6 4 4 7-8m-5 0h5v5',
  dollar: 'M12 2v20m5-16H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6',
  receipt: 'M5 3l2 2 2-2 3 2 3-2 2 2 2-2v18l-2-2-2 2-3-2-3 2-2-2-2 2V3Zm4 6h6m-6 4h6',
  alert: 'M10.3 4.3 2.8 18a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L13.7 4.3a2 2 0 0 0-3.4 0ZM12 9v4m0 3.5h.01',
  close: 'm6 6 12 12M18 6 6 18',
  menu: 'M4 6h16M4 12h16M4 18h16',
  lock: 'M6 10h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1Zm2 0V7a4 4 0 1 1 8 0v3m-4 4v2',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5m-7 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
  exit: 'M10 17l5-5-5-5m-7 5h12M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7',
  check: 'm5 12 4 4L19 6',
}
type IconName = keyof typeof paths
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}

const pages = [
  { name: 'Overview', icon: 'overview', description: 'Track sales, stock, and store performance at a glance.' },
  { name: 'Sales', icon: 'sales', description: 'Record transactions and track your weekly sales.' },
  { name: 'Inventory', icon: 'inventory', description: 'Monitor stock levels and add products to your catalog.' },
  { name: 'Finance', icon: 'finance', description: 'Track your store income and expenses in one place.' },
  { name: 'Employees', icon: 'employees', description: 'View your team and keep track of new hires.' },
] as const
type Page = typeof pages[number]['name']
type Section = Exclude<Page, 'Overview'>
type Product = { id: string; name: string; category: string; quantity: number; minimum: number; price: number; date: string; time?: string }
type Sale = { id: string; product: string; productId: string; quantity: number; amount: number; date: string; time?: string }
type Entry = { id: string; name: string; type: string; amount: number; date: string; time?: string }
type Employee = { id: string; name: string; role: string; date: string }
type Modal = Section | 'Settings' | 'Profile' | 'Password' | 'Logout' | 'Record' | 'History'
type Editable = { section: 'Sales'; row: Sale } | { section: 'Inventory'; row: Product } | { section: 'Finance'; row: Entry }
type RecordChange = { action: 'Add' | 'Update' | 'Delete'; table: Section; recordId: string }
type HistoryEntry = RecordChange & { id: string; timestamp: Date }
const actions: Record<Section, string> = { Sales: 'New sale', Inventory: 'Add product', Finance: 'Add entry', Employees: 'Add employee' }
const colors = ['bg-[#eee9ff] text-[#6043ba]', 'bg-[#e3f6f0] text-[#19715a]', 'bg-[#fff0de] text-[#9a561a]', 'bg-[#e8eeff] text-[#3c56ab]']
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
const fmtMoney = (amount: number) => money.format(amount)
const sum = (rows: Sale[]) => rows.reduce((total, row) => total + row.amount, 0)
function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
function dateAgo(days = 0) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}
const displayDate = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const displayTime = (time?: string) => time ? new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '—'
const currentTime = () => new Date().toTimeString().slice(0, 5)
const todayKey = () => dateKey(dateAgo())
const dayKey = (n: number) => dateKey(dateAgo(n))
const seedProducts = (): Product[] => [
  { id: 'P-101', name: 'Oat Milk 1L', category: 'Beverages', quantity: 4, minimum: 10, price: 4.5, date: dayKey(0) },
  { id: 'P-102', name: 'Organic Eggs', category: 'Dairy & eggs', quantity: 6, minimum: 12, price: 6, date: dayKey(2) },
  { id: 'P-103', name: 'Whole Wheat Bread', category: 'Bakery', quantity: 8, minimum: 15, price: 4.75, date: dayKey(4) },
  { id: 'P-104', name: 'Arabica Coffee', category: 'Pantry', quantity: 36, minimum: 12, price: 16, date: dayKey(5) },
  { id: 'P-105', name: 'Olive Oil', category: 'Pantry', quantity: 28, minimum: 10, price: 12, date: dayKey(8) },
]
const seedSales = (): Sale[] => {
  const products = seedProducts()
  return [1248, 1560, 1080, 1380, 900, 1056, 744, 720, 792, 648, 860, 820, 718, 680].flatMap((amount, day) =>
    [0.5, 1 / 3, 1 / 6].map((share, i) => {
      const product = products[(day + i + 3) % products.length]
      const subtotal = Math.round(amount * share * 100) / 100
      return { id: `S-${1042 - day * 3 - i}`, product: product.name, productId: product.id, quantity: Math.max(1, Math.round(subtotal / product.price)), amount: subtotal, date: dayKey(day) }
    }))
}
const seedEntries = (): Entry[] => [
  { id: 'F-201', name: 'Supplier delivery', type: 'Expense', amount: 340, date: dayKey(0) },
  { id: 'F-202', name: 'Bulk order deposit', type: 'Income', amount: 520, date: dayKey(2) },
  { id: 'F-203', name: 'Store supplies', type: 'Expense', amount: 125, date: dayKey(3) },
]
const seedEmployees = (): Employee[] => [
  { id: 'E-001', name: 'Alex Morgan', role: 'Store Manager', date: dayKey(60) },
  { id: 'E-002', name: 'Jamie Chen', role: 'Cashier', date: dayKey(3) },
  { id: 'E-003', name: 'Sam Rivera', role: 'Stock Associate', date: dayKey(5) },
]

const panel = 'min-w-0 rounded-[18px] border border-line bg-surface shadow-[0_2px_4px_#24204005]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-linear-to-r from-[#6943d3] to-[#784ade] px-4 py-2 text-sm font-semibold text-white shadow-[0_3px_8px_#5d37bb33] hover:from-[#5933be] hover:to-[#6236c9]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-soft'
const link = 'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-brand hover:underline'
const field = 'min-h-11 w-full rounded-[9px] border border-line bg-canvas px-3 text-sm text-ink'

function HeroArt() {
  return <svg aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 h-full w-[58%] opacity-65 max-sm:w-full max-sm:opacity-30" viewBox="0 0 650 170" fill="none" preserveAspectRatio="xMaxYMid slice">
    <defs><linearGradient id="ribbons" x1="200" y1="180" x2="540" y2="5" gradientUnits="userSpaceOnUse"><stop stopColor="#C8B2FF" stopOpacity="0" /><stop offset=".6" stopColor="#D1BDFF" stopOpacity=".55" /><stop offset="1" stopColor="#F2DEFF" stopOpacity=".4" /></linearGradient></defs>
    <g stroke="url(#ribbons)">{Array.from({ length: 19 }, (_, i) => <path key={i} d={`M${63 + i * 13} 185C${280 + i * 8} 174 ${275 + i * 10} ${-85 + i * 9} 489 ${-23 + i * 5}S${603 + i * 5} ${142 + i * 5} 695 ${112 + i * 7}`} />)}</g>
    <path d="M517 40c0 9-4 12-12 12 8 0 12 4 12 12 0-8 4-12 12-12-8 0-12-3-12-12ZM432 94c0 5-3 8-8 8 5 0 8 3 8 8 0-5 3-8 8-8-5 0-8-3-8-8ZM585 112c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Z" fill="#decfff" />
  </svg>
}

function Metric({ title, value, note, icon, tone }: { title: string; value: string; note: ReactNode; icon: IconName; tone: number }) {
  return <article className={`${panel} p-[18px]`}>
    <div className="flex items-center gap-3"><span className={`grid size-10 shrink-0 place-items-center rounded-[10px] ${colors[tone]}`}><Icon name={icon} size={19} /></span><h3 className="text-sm font-semibold text-muted">{title}</h3></div>
    <p className="mt-3 text-[27px] leading-8 font-bold tracking-[-.04em] tabular-nums">{value}</p>
    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted">{note}</div>
  </article>
}

function Chart({ sales, days, setDays }: { sales: Sale[]; days: number; setDays: (n: number) => void }) {
  const [selected, setSelected] = useState('')
  const data = Array.from({ length: days }, (_, i) => {
    const date = dateAgo(days - 1 - i), key = dateKey(date)
    return { key, label: date.toLocaleDateString('en-US', { weekday: 'short' }), value: sum(sales.filter(s => s.date === key)) }
  })
  const active = data.find(d => d.key === selected)
  const peak = Math.max(...data.map(d => d.value))
  const max = Math.max(400, Math.ceil(peak / 400) * 400)
  const axis = (n: number) => n >= 1000 ? `$${+(n / 1000).toFixed(2)}k` : `$${Math.round(n)}`
  return <section className={`${panel} p-5 sm:px-[22px]`} aria-label="Sales performance">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div><h2 className="text-lg font-bold tracking-[-.02em]">Sales performance</h2><p className="mt-0.5 text-sm text-muted">{active ? `${displayDate(active.key)} · ${fmtMoney(active.value)}` : 'Revenue over time'}</p></div>
      <label className={`${secondary} relative !px-0 !py-0`}><select className="min-h-11 appearance-none rounded-[10px] bg-transparent pr-8 pl-3" aria-label="Sales chart period" value={days} onChange={e => { setSelected(''); setDays(Number(e.target.value)) }}><option value={7}>Last 7 days</option><option value={14}>Last 14 days</option></select><span className="pointer-events-none absolute right-2.5"><Icon name="down" size={14} /></span></label>
    </div>
    <div className="mt-3 overflow-x-auto px-1 pt-2 pb-6">
    <div className="grid grid-cols-[minmax(35px,auto)_1fr] gap-x-2 sm:gap-x-3" style={{ minWidth: days === 14 ? 676 : 352 }}>
      <div className="flex h-[156px] translate-y-[-7px] flex-col justify-between text-right text-xs text-muted tabular-nums">{[1, .75, .5, .25, 0].map(f => <span key={f}>{axis(max * f)}</span>)}</div>
      <div className="relative h-[145px]">
        <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">{data.slice(0, 5).map(d => <span key={d.key} className="border-t border-dashed border-line last:border-solid" />)}</div>
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}>
          {data.map((day, i) => <div key={day.key} className="relative min-w-0">
            <button type="button" aria-pressed={day.key === selected} aria-label={`${displayDate(day.key)}: ${fmtMoney(day.value)}`} onClick={() => setSelected(day.key === selected ? '' : day.key)} className="group absolute inset-y-0 left-1/2 flex w-full min-w-[44px] -translate-x-1/2 items-end justify-center rounded-md focus-visible:z-10">
              <span title={`${day.label}: ${fmtMoney(day.value)}`} className={`block w-[70%] max-w-[44px] rounded-t-[5px] transition-colors ${day.key === selected || (!active && day.value === peak) ? 'bg-linear-to-t from-[#7444de] to-[#936af1]' : 'bg-[#cbb8fb] group-hover:bg-[#ad90f7]'}`} style={{ height: `${day.value / max * 100}%`, minHeight: 2 }} />
            </button>
            {(days === 7 || i % 2 === 1) && <span className="pointer-events-none absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 text-xs font-medium text-muted">{day.label}</span>}
          </div>)}
        </div>
      </div>
    </div>
    </div>
    <div className="flex items-center gap-2 text-sm text-muted"><span className="size-2.5 rounded-full bg-[#8558e5]" />Sales revenue</div>
  </section>
}

function RecordTable({ headers, rows, title, subtitle, action, onRecord }: { headers: string[]; rows: ReactNode[][]; title: string; subtitle: string; action?: ReactNode; onRecord?: (id: string) => void }) {
  return <section className={`${panel} overflow-hidden`}>
    <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-[22px]"><div><h2 className="text-lg font-bold tracking-[-.02em]">{title}</h2><p className="mt-0.5 text-sm text-muted">{subtitle}</p></div>{action}</div>
    {rows.length ? <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={title}><table className="w-full min-w-[550px] border-collapse whitespace-nowrap text-left text-sm">
      <thead className="border-y border-line bg-soft text-muted"><tr>{headers.map(h => <th key={h} scope="col" className="px-5 py-3 font-semibold sm:px-[22px]">{h}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={String(row[0])} onClick={onRecord ? e => { e.currentTarget.querySelector('button')?.focus(); onRecord(String(row[0])) } : undefined} className={`border-b border-line last:border-0 hover:bg-soft ${onRecord ? 'cursor-pointer' : ''}`}>{row.map((value, i) => <td key={headers[i]} className={`px-5 sm:px-[22px] ${i === 0 && onRecord ? 'py-0' : 'py-[13px]'} ${i === 0 ? 'font-semibold text-ink' : 'text-muted'}`}>{i === 0 && onRecord ? <button type="button" aria-label={`Manage record ${value}`} aria-haspopup="dialog" className="min-h-11 min-w-11 rounded text-left font-semibold text-brand hover:underline">{value}</button> : value}</td>)}</tr>)}</tbody>
    </table></div> : <p className="border-t border-line p-6 text-sm text-muted">No records for this period.</p>}
  </section>
}
function Badge({ children, warning = false }: { children: ReactNode; warning?: boolean }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${warning ? 'bg-[#fff0de] text-[#894811]' : 'bg-[#e3f6f0] text-[#16644d]'}`}><span className="size-1.5 rounded-full bg-current" />{children}</span>
}
function HistoryLog({ entries, back }: { entries: HistoryEntry[]; back: () => void }) {
  return <div className="grid gap-4">
    <p className="text-sm text-muted">Changes from this session, newest first. The date and time show when the change was made.</p>
    {entries.length ? <div tabIndex={0} role="region" aria-label="Record history" className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-b border-line bg-soft text-muted"><tr>{['Action', 'Table', 'Record ID', 'Date', 'Time'].map(label => <th key={label} scope="col" className="px-3 py-3 font-semibold">{label}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{entries.map(entry => <tr key={entry.id} className="hover:bg-soft">
          <td className="px-3 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colors[entry.action === 'Delete' ? 2 : entry.action === 'Add' ? 1 : 0]}`}>{entry.action}</span></td>
          <td className="px-3 py-3">{entry.table}</td><td className="px-3 py-3 font-medium">{entry.recordId}</td>
          <td className="px-3 py-3 text-muted">{displayDate(dateKey(entry.timestamp))}</td><td className="px-3 py-3 text-muted tabular-nums">{entry.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="rounded-xl border border-dashed border-line bg-soft p-5 text-sm text-muted">No changes yet. Add, update, or delete a record to see it here.</p>}
    <button type="button" onClick={back} className={`${secondary} justify-self-start`}>Back to settings</button>
  </div>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}{children}</label>
}

export default function App() {
  const [page, setPage] = useState<Page>('Overview')
  const [products, setProducts] = useState(seedProducts)
  const [sales, setSales] = useState(seedSales)
  const [entries, setEntries] = useState(seedEntries)
  const [employees, setEmployees] = useState(seedEmployees)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [days, setDays] = useState(7)
  const [weeklyOnly, setWeeklyOnly] = useState(false)
  const [theme, setTheme] = useState('light')
  const [profile, setProfile] = useState({ name: 'Alex Morgan', email: 'alex@example.com' })
  const [signedOut, setSignedOut] = useState(true)
  const [recovering, setRecovering] = useState(false)
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [recoveryFeedback, setRecoveryFeedback] = useState<'invalid' | 'preview' | null>(null)
  const [modal, setModal] = useState<Modal | null>(null)
  const [record, setRecord] = useState<Editable | null>(null)
  const [recordMode, setRecordMode] = useState<'options' | 'update' | 'delete'>('options')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [entryError, setEntryError] = useState('')
  const [selectedProduct, setSelectedProduct] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const loginButton = useRef<HTMLButtonElement>(null)
  const authHeading = useRef<HTMLHeadingElement>(null)
  const workspace = useRef<HTMLElement>(null)
  const dark = theme === 'dark'
  const toggleTheme = () => setTheme(current => current === 'dark' ? 'light' : 'dark')
  useLayoutEffect(() => {
    if (!signedOut) workspace.current?.focus()
  }, [signedOut])
  useLayoutEffect(() => {
    if (!modal || !dialog.current) return
    if (!dialog.current.open) dialog.current.showModal()
    const focus = dialog.current.querySelector<HTMLElement>('form input, [data-record-focus]') ?? dialog.current.querySelector('button')
    focus?.focus()
  }, [modal, recordMode])
  const today = todayKey()
  const low = products.filter(p => p.quantity <= p.minimum)
  const todaySales = sales.filter(s => s.date === today)
  const yesterdayTotal = sum(sales.filter(s => s.date === dayKey(1)))
  const change = yesterdayTotal ? Math.round((sum(todaySales) / yesterdayTotal - 1) * 100) : null
  const weekStart = dayKey(6)
  const inWeek = (date: string) => date >= weekStart && date <= today
  const visible = <T extends { date: string; time?: string }>(rows: T[]) => rows.filter(r => !weeklyOnly || inWeek(r.date)).sort((a, b) => b.date.localeCompare(a.date) || (b.time ?? '').localeCompare(a.time ?? ''))
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase()).join('')
  const navigate = (next: Page) => { setPage(next); setWeeklyOnly(false); setMessage(''); setEntryError('') }
  function createDemoAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = event.currentTarget.elements
    const name = (fields.namedItem('displayName') as HTMLInputElement).value.trim()
    const email = (fields.namedItem('email') as HTMLInputElement).value.trim()
    setProfile({ name, email })
    setCreatingAccount(false)
    navigate('Overview')
    setMessage('Demo profile set up for this session.')
    setSignedOut(false)
  }
  function recoverPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const contact = String(new FormData(event.currentTarget).get('contact') ?? '').trim()
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
    const validPhone = /^\+?[\d ().-]+$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g, ''))
    setRecoveryFeedback(validEmail || validPhone ? 'preview' : 'invalid')
  }
  const open = (next: Modal) => {
    if (!dialog.current?.open) trigger.current = document.activeElement as HTMLElement
    setError(''); setModal(next); setSelectedProduct(products.find(p => p.quantity > 0)?.id ?? '')
  }
  const close = () => dialog.current?.close()
  function logChanges(...changes: RecordChange[]) {
    const timestamp = new Date()
    const batch = changes.map(change => ({ ...change, id: crypto.randomUUID(), timestamp }))
    setHistory(previous => [...batch, ...previous])
  }
  function openRecord(section: Editable['section'], id: string) {
    const sale = section === 'Sales' ? sales.find(s => s.id === id) : undefined
    const product = section === 'Inventory' ? products.find(p => p.id === id) : undefined
    const entry = section === 'Finance' ? entries.find(e => e.id === id) : undefined
    const next: Editable | null = sale ? { section: 'Sales', row: sale } : product ? { section: 'Inventory', row: product } : entry ? { section: 'Finance', row: entry } : null
    if (!next) return
    setRecord(next)
    setRecordMode('options')
    open('Record')
  }
  const editedSaleProduct = record?.section === 'Sales' ? products.find(p => p.id === record.row.productId) : undefined
  function deleteRecord() {
    if (!record) return
    const { row } = record
    const changes: RecordChange[] = [{ action: 'Delete', table: record.section, recordId: row.id }]
    if (record.section === 'Sales') {
      const sale = record.row
      setSales(prev => prev.filter(s => s.id !== sale.id))
      setProducts(prev => prev.map(p => p.id === sale.productId ? { ...p, quantity: p.quantity + sale.quantity } : p))
      if (editedSaleProduct) changes.push({ action: 'Update', table: 'Inventory', recordId: sale.productId })
    } else if (record.section === 'Inventory') setProducts(prev => prev.filter(p => p.id !== row.id))
    else setEntries(prev => prev.filter(e => e.id !== row.id))
    logChanges(...changes)
    setMessage('Record deleted.')
    close()
  }
  const availableProducts = products.filter(p => p.quantity > 0)
  const saleProduct = availableProducts.find(p => p.id === selectedProduct) ?? availableProducts[0]
  function submit(event: FormEvent<HTMLFormElement>, inlineSection?: Section) {
    event.preventDefault()
    const section = inlineSection ?? modal
    const showError = inlineSection ? setEntryError : setError
    const notify = (message: string) => {
      showError('')
      setMessage(message)
      if (inlineSection) {
        event.currentTarget.reset()
        setSelectedProduct('')
        if (weeklyOnly && !inWeek(date)) setWeeklyOnly(false)
      } else close()
    }
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) ?? '').trim()
    const num = (key: string) => Number(data.get(key))
    const id = crypto.randomUUID().slice(0, 8).toUpperCase()
    const date = text('date')
    const time = text('time')
    if (section === 'Record' && record) {
      const changes: RecordChange[] = [{ action: 'Update', table: record.section, recordId: record.row.id }]
      if (record.section === 'Sales') {
        const sale = record.row
        const quantity = num('quantity')
        const difference = quantity - sale.quantity
        if (!Number.isInteger(quantity) || quantity < 1 || (editedSaleProduct ? difference > editedSaleProduct.quantity : difference !== 0)) {
          showError('Check the quantity against the available stock.'); return
        }
        setSales(prev => prev.map(s => s.id === sale.id ? { ...s, date, time, quantity, amount: Math.round(sale.amount * quantity / sale.quantity * 100) / 100 } : s))
        if (difference) {
          setProducts(prev => prev.map(p => p.id === sale.productId ? { ...p, quantity: p.quantity - difference } : p))
          changes.push({ action: 'Update', table: 'Inventory', recordId: sale.productId })
        }
      } else if (record.section === 'Inventory') {
        if (!text('name') || !text('category')) { showError('Enter a product name and category.'); return }
        setProducts(prev => prev.map(p => p.id === record.row.id ? { ...p, date, time, name: text('name'), category: text('category'), quantity: num('quantity'), minimum: num('minimum'), price: num('price') } : p))
      } else {
        if (!text('name')) { showError('Enter an entry description.'); return }
        setEntries(prev => prev.map(e => e.id === record.row.id ? { ...e, date, time, name: text('name'), type: text('type'), amount: num('amount') } : e))
      }
      if (weeklyOnly && !inWeek(date)) setWeeklyOnly(false)
      logChanges(...changes)
      notify('Record updated.')
    } else if (section === 'Sales') {
      const quantity = num('quantity')
      if (!saleProduct || quantity < 1 || quantity > saleProduct.quantity) { showError('The sale quantity exceeds available stock.'); return }
      setSales(prev => [{ id: `S-${id}`, date, time, product: saleProduct.name, productId: saleProduct.id, quantity, amount: Math.round(saleProduct.price * quantity * 100) / 100 }, ...prev])
      setProducts(prev => prev.map(p => p.id === saleProduct.id ? { ...p, quantity: p.quantity - quantity } : p))
      logChanges({ action: 'Add', table: 'Sales', recordId: `S-${id}` }, { action: 'Update', table: 'Inventory', recordId: saleProduct.id })
      notify('Sale recorded and inventory updated.')
    } else if (section === 'Inventory') {
      if (!text('name') || !text('category')) { showError('Enter a product name and category.'); return }
      setProducts(prev => [{ id: `P-${id}`, date, time, name: text('name'), category: text('category'), quantity: num('quantity'), minimum: num('minimum'), price: num('price') }, ...prev])
      logChanges({ action: 'Add', table: 'Inventory', recordId: `P-${id}` })
      notify('Product added to inventory.')
    } else if (section === 'Finance') {
      if (!text('name')) { showError('Enter an entry description.'); return }
      setEntries(prev => [{ id: `F-${id}`, date, time, name: text('name'), type: text('type'), amount: num('amount') }, ...prev])
      logChanges({ action: 'Add', table: 'Finance', recordId: `F-${id}` })
      notify('Finance entry added.')
    } else if (section === 'Employees') {
      if (!text('name') || !text('role')) { showError('Enter an employee name and role.'); return }
      setEmployees(prev => [{ id: `E-${id}`, date, name: text('name'), role: text('role') }, ...prev])
      logChanges({ action: 'Add', table: 'Employees', recordId: `E-${id}` })
      notify('Employee added.')
    } else if (section === 'Profile') {
      if (!text('name')) { showError('Enter a display name.'); return }
      setProfile({ name: text('name'), email: text('email') })
      notify('Profile updated for this session.')
    }
  }
  const salesTable = (records: Sale[], overview = false) => <RecordTable headers={['Sale ID', 'Product', 'Date', ...(!overview ? ['Time'] : []), 'Quantity', 'Amount', 'Status']} rows={records.map(s => [s.id, s.product, displayDate(s.date), ...(!overview ? [displayTime(s.time)] : []), s.quantity, fmtMoney(s.amount), <Badge>Completed</Badge>])} title={overview ? 'Recent sales' : 'Sales transactions'} subtitle={overview ? 'The latest transactions from your store.' : 'Select a sale to update or delete it.'} onRecord={overview ? undefined : id => openRecord('Sales', id)} action={overview ? <button className={link} onClick={() => navigate('Sales')}>View all sales <Icon name="arrow" size={16} /></button> : undefined} />
  const current = pages.find(item => item.name === page)!
  const dateField = (label = 'Date', date = today) => <Field label={label}><input className={field} type="date" name="date" required defaultValue={date} /></Field>
  const entryFields = (section: Editable['section'], editing?: Editable) => {
    const timestamp = <>{dateField(section === 'Inventory' ? 'Date added' : 'Date', editing?.row.date)}<Field label="Time"><input className={field} type="time" name="time" required defaultValue={editing?.row.time ?? currentTime()} /></Field></>
    if (editing?.section === 'Sales') return <>
      <Field label="Product"><input className={field} readOnly value={editing.row.product} /></Field>
      <Field label="Quantity"><input className={field} name="quantity" type="number" min="1" max={editing.row.quantity + (editedSaleProduct?.quantity ?? 0)} step="1" defaultValue={editing.row.quantity} readOnly={!editedSaleProduct} required /></Field>
      {timestamp}
    </>
    if (section === 'Sales') return <>
      <Field label="Product"><select className={`${field} min-w-0`} required value={saleProduct?.id ?? ''} onChange={e => setSelectedProduct(e.target.value)}>{availableProducts.length ? availableProducts.map(p => <option key={p.id} value={p.id}>{p.name} ({p.quantity} in stock)</option>) : <option value="">No products in stock</option>}</select></Field>
      <Field label={saleProduct ? `Quantity · ${fmtMoney(saleProduct.price)} each` : 'Quantity'}><input className={field} name="quantity" type="number" min="1" max={saleProduct?.quantity} step="1" defaultValue="1" required /></Field>
      {timestamp}
    </>
    const product = editing?.section === 'Inventory' ? editing.row : undefined
    if (section === 'Inventory') return <>
      <Field label="Product name"><input className={field} name="name" required maxLength={80} defaultValue={product?.name} /></Field>
      <Field label="Category"><input className={field} name="category" required maxLength={50} defaultValue={product?.category} /></Field>
      <Field label="Stock quantity"><input className={field} name="quantity" type="number" min="0" step="1" required defaultValue={product?.quantity} /></Field>
      <Field label="Reorder level"><input className={field} name="minimum" type="number" min="0" step="1" required defaultValue={product?.minimum} /></Field>
      <Field label="Unit price ($)"><input className={field} name="price" type="number" min="0.01" step=".01" required defaultValue={product?.price} /></Field>
      {timestamp}
    </>
    const entry = editing?.section === 'Finance' ? editing.row : undefined
    return <>
      <Field label="Description"><input className={field} name="name" required maxLength={80} defaultValue={entry?.name} /></Field>
      <Field label="Type"><select className={field} name="type" defaultValue={entry?.type ?? 'Income'}><option>Income</option><option>Expense</option></select></Field>
      <Field label="Amount ($)"><input className={field} name="amount" type="number" min="0.01" step=".01" required defaultValue={entry?.amount} /></Field>
      {timestamp}
    </>
  }

  return <div data-theme={theme} className="min-h-screen bg-canvas font-sans text-ink">
    {signedOut ? <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_top,#8059d523,transparent_65%)] p-5">
      <div className={`${panel} w-full max-w-[430px] overflow-hidden`}>
        <div className="relative isolate overflow-hidden bg-linear-to-r from-[#482a98] to-[#7344ce] px-6 py-7 text-white sm:px-8">
          <HeroArt />
          <div className="relative flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl border border-white/30 bg-white/15"><Icon name="logo" size={25} /></span><div><p className="text-xl font-bold tracking-wide">GSMS</p><p className="text-sm text-[#f3ebff]">Store management</p></div></div>
        </div>
        <div className="p-6 sm:p-8">
          <h1 ref={authHeading} tabIndex={-1} className="text-[28px] font-bold tracking-tight">{recovering ? 'Recover your account' : creatingAccount ? 'Create account' : 'Log in\u00a0\u00a0'}</h1>
          {recovering && <p className="mt-2 text-sm leading-relaxed text-muted">Enter your email address or phone number to preview password recovery.</p>}
          {creatingAccount && <p className="mt-2 text-sm leading-relaxed text-muted">Use sample details to set up a demo profile. No real account is created, and the password is not saved.</p>}
          {recovering ? <form key="recovery" className="mt-5 grid gap-3" onSubmit={recoverPassword}>
            <Field label="Email address or phone number"><input className={field} name="contact" required autoCapitalize="none" spellCheck={false} placeholder="Email or phone number" aria-invalid={recoveryFeedback === 'invalid' || undefined} aria-describedby={recoveryFeedback ? 'recovery-feedback' : undefined} onChange={() => setRecoveryFeedback(null)} /></Field>
            {recoveryFeedback === 'invalid' && <p id="recovery-feedback" role="alert" className="text-sm font-semibold text-brand">Enter a valid email address or phone number.</p>}
            {recoveryFeedback === 'preview' && <p id="recovery-feedback" role="status" className="rounded-lg border border-line bg-soft px-3 py-2 text-sm text-muted">Recovery is a preview only. No email or text message was sent.</p>}
            <button className={`${primary} mt-1 w-full`} type="submit">Continue <Icon name="arrow" size={18} /></button>
            <button className={`${link} justify-self-center`} type="button" onClick={() => { setRecovering(false); setRecoveryFeedback(null); authHeading.current?.focus() }}>Back to login</button>
          </form> : creatingAccount ? <form key="create-account" className="mt-5 grid gap-3" onSubmit={createDemoAccount}>
            <Field label="User name"><input className={field} name="displayName" autoComplete="name" placeholder="Enter your name" maxLength={60} pattern={'.*\\S.*'} required /></Field>
            <Field label="User ID"><input className={field} name="userId" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="Choose a user ID" maxLength={40} pattern={'\\S+'} title="Use a user ID without spaces." required /></Field>
            <Field label="Email"><input className={field} name="email" type="email" autoComplete="email" placeholder="Enter an email address" required /></Field>
            <Field label="Password"><input className={field} name="password" type="password" autoComplete="new-password" placeholder="Enter a sample password" required /></Field>
            <Field label="Business or shop name"><input className={field} name="business" autoComplete="organization" placeholder="Enter your business or shop name" maxLength={80} pattern={'.*\\S.*'} required /></Field>
            <button className={`${primary} mt-1 w-full`} type="submit">Create account <Icon name="arrow" size={18} /></button>
            <button className={`${link} justify-self-center`} type="button" onClick={() => { setCreatingAccount(false); authHeading.current?.focus() }}>Back to login</button>
          </form> : <form key="login" className="mt-5 grid gap-3" onSubmit={event => { event.preventDefault(); navigate('Overview'); setSignedOut(false) }}>
            <Field label="Email, phone number, or user ID"><input className={field} name="identifier" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="Enter email, phone number, or user ID" /></Field>
            <Field label="Password"><input className={field} name="password" type="password" autoComplete="current-password" placeholder="Enter password" /></Field>
            <button className={`${link} justify-self-end`} type="button" onClick={() => { setRecovering(true); authHeading.current?.focus() }}>Forgot password?</button>
            <div className="grid grid-cols-[auto_1fr] gap-2">
              <button className={secondary} type="button" onClick={() => { setCreatingAccount(true); authHeading.current?.focus() }}>Create account</button>
              <button ref={loginButton} className={primary} type="submit">Log in <Icon name="arrow" size={18} /></button>
            </div>
          </form>}
        </div>
      </div>
    </main> : <>
      <header className="sticky top-0 z-40 flex h-[72px] items-center border-b border-line bg-surface">
        <div className="flex h-full shrink-0 items-center px-4 sm:px-6 lg:w-[226px] lg:bg-[#201a36] lg:px-[23px] lg:text-white"><button className="flex min-h-11 items-center gap-2.5 rounded-lg" aria-label="GSMS overview" onClick={() => navigate('Overview')}><span className="grid size-9 place-items-center rounded-[10px] bg-linear-to-br from-[#a17af8] to-[#6c45d1] text-white"><Icon name="logo" size={23} /></span><span className="text-xl font-bold tracking-[.02em]">GSMS</span></button></div>
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3 sm:px-6 lg:px-8"><div className="flex min-w-0 items-center gap-2 truncate text-sm text-muted"><span className="hidden sm:inline"><Icon name="chevron" size={14} /></span><span className="hidden truncate font-semibold text-ink min-[420px]:inline">{page}</span></div><div className="flex shrink-0 items-center gap-1 sm:gap-2"><button type="button" onClick={() => open('Settings')} aria-label="Settings" aria-haspopup="dialog" title="Settings" className="grid size-11 place-items-center rounded-lg text-muted hover:bg-soft"><Icon name="settings" size={19} /></button><button onClick={() => open('Profile')} className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-1.5 hover:bg-soft" aria-label="Edit profile" aria-haspopup="dialog"><span className="grid size-9 place-items-center rounded-full bg-[#eee7ff] text-sm font-bold text-[#6341b5]">{initials}</span><span className="hidden max-w-40 truncate text-sm font-semibold sm:inline">{profile.name}</span></button></div></div>
      </header>
      <nav aria-label="Workspace" className="sticky top-[72px] z-30 flex gap-1 overflow-x-auto bg-linear-to-b from-[#201a36] to-[#2b2044] px-2 py-2 text-[#e2d9f1] sm:gap-1.5 sm:px-6 lg:fixed lg:bottom-0 lg:left-0 lg:w-[226px] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:px-4 lg:pt-6 lg:pb-4">
        <p className="hidden px-3 pb-1.5 text-sm font-semibold tracking-[.12em] text-[#c2b5d7] lg:block">WORKSPACE</p>
        {pages.map(item => <button key={item.name} title={item.name} aria-current={page === item.name ? 'page' : undefined} onClick={() => navigate(item.name)} className={`flex min-h-11 min-w-11 flex-1 items-center justify-center gap-2 rounded-[9px] text-sm font-semibold lg:flex-none lg:justify-start lg:gap-3 lg:px-3 ${page === item.name ? 'bg-linear-to-r from-[#754bd4] to-[#6440b8] text-white shadow-[0_3px_10px_#100b2555]' : 'hover:bg-white/10 hover:text-white'}`}><Icon name={item.icon} size={19} /><span className="sr-only md:not-sr-only">{item.name}</span></button>)}
      </nav>
      <main ref={workspace} tabIndex={-1} aria-label="Store workspace" className="lg:ml-[226px]">
        <div className="mx-auto max-w-[1510px] px-4 pt-6 pb-10 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">{page !== 'Overview' && <div><h1 className="text-[32px] leading-[1.15] font-bold tracking-[-.043em]">{page}</h1><p className="mt-1.5 text-sm text-muted sm:text-[15px]">{current.description}</p></div>}<div className="flex flex-wrap items-center gap-2.5">{page === 'Overview' ? <span className={secondary}><Icon name="calendar" size={17} />{dateAgo().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span> : <button className={secondary} aria-pressed={weeklyOnly} onClick={() => setWeeklyOnly(!weeklyOnly)}><Icon name="calendar" size={17} />{weeklyOnly ? 'Last 7 days' : 'All dates'}<Icon name="down" size={14} /></button>}{page === 'Overview' && <button className={primary} onClick={() => open('Sales')}><Icon name="plus" size={18} />New sale</button>}</div></div>
          {message && <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-brand"><span className="flex items-center gap-2"><Icon name="check" size={17} />{message}</span><button className="grid size-11 place-items-center rounded-lg hover:bg-soft" aria-label="Dismiss message" onClick={() => setMessage('')}><Icon name="close" size={17} /></button></div>}
          {page === 'Overview' ? <div className="grid gap-5">
            <section className="relative isolate flex min-h-[142px] items-center overflow-hidden rounded-[18px] bg-linear-to-r from-[#482a98] via-[#653ac3] to-[#7344ce] px-5 py-5 text-white shadow-[0_4px_14px_#4e2ca826] sm:px-7">
              <HeroArt /><div className="relative"><p className="flex items-center gap-2 text-sm font-semibold tracking-[.09em] text-[#efe5ff]"><span className="size-1.5 rounded-full bg-[#d9c3ff]" />STORE SNAPSHOT</p><h2 className="mt-2 text-[26px] leading-tight font-bold tracking-[-.035em] sm:text-[30px]">Welcome back, {profile.name.split(' ')[0]}.</h2><p className="mt-1.5 text-sm text-[#f3ebff]">Here’s what’s happening in your store today.</p></div>
            </section>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
              <Metric title="Daily sales" value={fmtMoney(sum(todaySales))} icon="dollar" tone={0} note={change === null ? 'No sales yesterday' : <><span className="inline-flex items-center gap-1 font-semibold text-brand">{change >= 0 ? <Icon name="trend" size={15} /> : null}{change > 0 ? '+' : ''}{change}%</span> vs. yesterday</>} />
              <Metric title="Transactions" value={String(todaySales.length)} icon="receipt" tone={1} note="Completed today" />
              <Metric title="Low stock items" value={String(low.length)} icon="alert" tone={2} note={low.length ? 'Need restocking' : 'Stock levels are healthy'} />
              <Metric title="Weekly revenue" value={fmtMoney(sum(sales.filter(s => inWeek(s.date))))} icon="trend" tone={3} note="Sales in the last 7 days" />
            </div>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
              <Chart sales={sales} days={days} setDays={setDays} />
              <section className={`${panel} flex flex-col p-5 sm:px-[22px]`}>
                <div className="flex items-start justify-between gap-2"><div><h2 className="text-lg font-bold tracking-[-.02em]">Low stock alerts</h2><p className="mt-0.5 text-sm text-muted">Products that need your attention</p></div><span className="grid min-h-7 min-w-7 shrink-0 place-items-center rounded-full bg-[#fff0de] px-1 text-xs font-bold text-[#894811]">{low.length}</span></div>
                <div className="mt-2 divide-y divide-line">{low.slice(0, 3).map((p, i) => <div key={p.id} className="flex items-center gap-2.5 py-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-[9px] ${colors[[0, 2, 1][i]]}`}><Icon name="inventory" size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm leading-5 font-semibold break-words">{p.name}</p><p className="text-sm leading-5 text-muted">{p.category}</p></div><span className="shrink-0 rounded-full bg-[#fff0de] px-2 py-1 text-xs font-semibold text-[#894811]">{p.quantity} left</span></div>)}{!low.length && <p className="py-3 text-sm text-muted">All products are above their stock thresholds.</p>}</div>
                <div className="mt-auto border-t border-line pt-1"><button onClick={() => navigate('Inventory')} className={link}>View inventory <Icon name="arrow" size={16} /></button></div>
              </section>
            </div>
            {salesTable(visible(sales).slice(0, 4), true)}
          </div> : <div className="grid gap-5">
            {page !== 'Employees' && <section className={`${panel} p-6 sm:p-7`} aria-labelledby="entry-heading">
              <h2 id="entry-heading" className="text-xl font-bold tracking-[-.02em]">{actions[page]}</h2>
              <form key={page} onSubmit={event => submit(event, page)} onReset={() => { setEntryError(''); setSelectedProduct('') }} className="mt-5 grid gap-5">
                <div className={`grid gap-4 sm:grid-cols-2 [&_input]:min-h-12 [&_input]:min-w-0 [&_select]:min-h-12 ${page === 'Sales' ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>{entryFields(page)}</div>
                {entryError && <p role="alert" className="text-sm font-semibold text-brand">{entryError}</p>}
                <div className="flex flex-wrap gap-2.5"><button type="submit" className={`${primary} disabled:cursor-not-allowed disabled:opacity-60`} disabled={page === 'Sales' && !saleProduct}>{page === 'Sales' ? 'Record sale' : page === 'Inventory' ? 'Save product' : 'Save entry'}</button><button type="reset" className={secondary}>Clear</button></div>
              </form>
            </section>}
            {page === 'Sales' && <><Chart sales={sales} days={days} setDays={setDays} />{salesTable(visible(sales))}</>}
            {page === 'Inventory' && <><div className="grid gap-4 sm:grid-cols-2"><Metric title="Products" value={String(products.length)} note="In your catalog" icon="inventory" tone={0} /><Metric title="Low stock items" value={String(low.length)} note="At or below the reorder level" icon="alert" tone={2} /></div><RecordTable title="Inventory records" subtitle="Select a product to update or delete it." onRecord={id => openRecord('Inventory', id)} headers={['Product ID', 'Product', 'Category', 'Added', 'Time', 'Stock', 'Reorder level', 'Unit price', 'Status']} rows={visible(products).map(p => [p.id, p.name, p.category, displayDate(p.date), displayTime(p.time), p.quantity, p.minimum, fmtMoney(p.price), <Badge warning={p.quantity <= p.minimum}>{p.quantity <= p.minimum ? 'Low stock' : 'In stock'}</Badge>])} /></>}
            {page === 'Finance' && (() => {
              const income = visible(entries).filter(e => e.type === 'Income').reduce((a, e) => a + e.amount, 0) + sum(visible(sales))
              const expenses = visible(entries).filter(e => e.type === 'Expense').reduce((a, e) => a + e.amount, 0)
              return <><div className="grid gap-4 sm:grid-cols-3"><Metric title="Income" value={fmtMoney(income)} note="Includes sales revenue" icon="trend" tone={1} /><Metric title="Expenses" value={fmtMoney(expenses)} note="Recorded expenses" icon="receipt" tone={2} /><Metric title="Net balance" value={fmtMoney(income - expenses)} note="Income minus expenses" icon="finance" tone={0} /></div><RecordTable title="Finance ledger" subtitle="Select an income or expense record to update or delete it." onRecord={id => openRecord(id.startsWith('S-') ? 'Sales' : 'Finance', id)} headers={['Entry ID', 'Description', 'Type', 'Date', 'Time', 'Amount']} rows={visible([...entries, ...sales.map(s => ({ ...s, name: `Sale · ${s.product}`, type: 'Income' }))]).map(e => [e.id, e.name, <Badge warning={e.type === 'Expense'}>{e.type}</Badge>, displayDate(e.date), displayTime(e.time), `${e.type === 'Expense' ? '−' : '+'}${fmtMoney(e.amount)}`])} /></>
            })()}
            {page === 'Employees' && <><div className="grid gap-4 sm:grid-cols-2"><Metric title="Team members" value={String(employees.length)} note="Total employees" icon="employees" tone={0} /><Metric title="New hires" value={String(employees.filter(e => inWeek(e.date)).length)} note="Joined in the last 7 days" icon="calendar" tone={1} /></div><RecordTable title="Employee directory" subtitle="Team members, roles and start dates." headers={['Employee ID', 'Name', 'Role', 'Start date']} rows={visible(employees).map(e => [e.id, e.name, e.role, displayDate(e.date)])} /></>}
            {page === 'Employees' && <div><button className={primary} onClick={() => open(page)}><Icon name="plus" size={18} />{actions[page]}</button></div>}
          </div>}
        </div>
      </main>
    </>}
    <dialog ref={dialog} aria-labelledby="modal-heading" onClose={() => { setModal(null); setRecord(null); (signedOut ? loginButton.current : trigger.current?.isConnected ? trigger.current : workspace.current)?.focus() }} className={`fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-auto rounded-[18px] border border-line bg-surface p-5 text-ink shadow-2xl backdrop:bg-[#171125]/50 sm:p-6 ${modal === 'History' ? 'max-w-[720px]' : 'max-w-[460px]'}`}>
      {modal && <><div className="mb-4 flex items-center justify-between gap-3"><h2 id="modal-heading" className="text-xl font-bold tracking-tight">{modal === 'Record' ? (recordMode === 'update' ? 'Update record' : recordMode === 'delete' ? 'Delete record?' : 'Manage record') : modal === 'History' ? 'History' : modal === 'Settings' ? 'Settings' : modal === 'Profile' ? 'Edit profile' : modal === 'Password' ? 'Password' : modal === 'Logout' ? 'Log out of the demo?' : actions[modal]}</h2><button className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-soft" aria-label="Close dialog" onClick={close}><Icon name="close" /></button></div>
        {modal === 'Settings' ? <div className="grid gap-2"><p className="mb-1 text-sm text-muted">Preferences apply to this demo session.</p><button type="button" onClick={toggleTheme} aria-label="Dark theme" aria-pressed={dark} className={`${secondary} justify-start`}><Icon name="sun" size={18} />Theme<span className="ml-auto text-muted">{dark ? 'Dark' : 'Light'}</span></button>{([['Password', 'Password', 'lock'], ['History', 'History', 'calendar'], ['Logout', 'Log out', 'exit']] as const).map(([target, label, icon]) => <button key={target} onClick={() => open(target)} className={`${secondary} justify-start`}><Icon name={icon} size={18} />{label}<span className="ml-auto"><Icon name="chevron" size={15} /></span></button>)}</div>
        : modal === 'History' ? <HistoryLog entries={history} back={() => open('Settings')} />
        : modal === 'Password' ? <div className="grid gap-4"><p className="text-sm text-muted">There is no account or password in this demo. Password changes require a connected sign-in system.</p><button className={secondary} onClick={() => open('Settings')}>Back to settings</button></div>
        : modal === 'Logout' ? <div className="grid gap-4"><p className="text-sm text-muted">You’ll leave the demo workspace. Your changes are available until you reload or close this page.</p><div className="flex justify-end gap-2"><button className={secondary} onClick={() => open('Settings')}>Cancel</button><button className={primary} onClick={() => { setSignedOut(true); close() }}>Log out</button></div></div>
        : modal === 'Record' && record ? <div className="grid gap-4">
          <p className="text-sm text-muted break-words">{record.row.id} · {'product' in record.row ? record.row.product : record.row.name}</p>
          {recordMode === 'options' ? <div className="flex flex-wrap gap-2"><button type="button" data-record-focus className={primary} onClick={() => setRecordMode('update')}>Update</button><button type="button" className={`${secondary} text-[#a72638] dark:text-[#ffb4bc]`} onClick={() => setRecordMode('delete')}>Delete data</button></div>
          : recordMode === 'delete' ? <><p className="text-sm text-muted">{record.section === 'Sales' ? 'Deleting this sale removes its revenue and returns the quantity to stock if the product is still in inventory.' : record.section === 'Inventory' ? 'This removes the product from inventory. Past sales remain in the ledger.' : 'This removes the entry from the ledger and updates the finance totals.'} This cannot be undone.</p><div className="flex flex-wrap justify-end gap-2"><button type="button" data-record-focus className={secondary} onClick={() => setRecordMode('options')}>Back</button><button type="button" className="inline-flex min-h-11 items-center rounded-[10px] bg-[#a72638] px-4 text-sm font-semibold text-white hover:bg-[#871d2c]" onClick={deleteRecord}>Delete record</button></div></>
          : <form onSubmit={event => submit(event)} className="grid gap-3">{entryFields(record.section, record)}{error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}<div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={() => { setError(''); setRecordMode('options') }}>Back</button><button type="submit" className={primary}>Save changes</button></div></form>}
        </div> : <form key={modal} onSubmit={event => submit(event)} className="grid gap-3">
          {(modal === 'Sales' || modal === 'Inventory' || modal === 'Finance') && entryFields(modal)}
          {modal === 'Employees' && <><Field label="Full name"><input className={field} name="name" required maxLength={80} /></Field><Field label="Role"><input className={field} name="role" required maxLength={50} /></Field>{dateField('Start date')}</>}
          {modal === 'Profile' && <><Field label="Display name"><input className={field} name="name" defaultValue={profile.name} required maxLength={60} /></Field><Field label="Email"><input className={field} name="email" type="email" defaultValue={profile.email} required /></Field></>}
          {error && <p role="alert" className="text-sm font-semibold text-brand">{error}</p>}
          <div className="mt-2 flex justify-end gap-2"><button className={secondary} type="button" onClick={close}>Cancel</button><button className={`${primary} disabled:cursor-not-allowed disabled:opacity-60`} disabled={modal === 'Sales' && !saleProduct} type="submit">{modal === 'Sales' ? 'Record sale' : 'Save changes'}</button></div>
        </form>}
      </>}
    </dialog>
  </div>
}
