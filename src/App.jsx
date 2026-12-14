import { useEffect, useMemo, useState } from 'react'
import { NavLink, Routes, Route, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined, Info, Settings,
  Wallet, Plus, Search, Bell, Menu, X, ArrowUpRight, ArrowDownRight,
  ShoppingBag, Utensils, Car, Receipt, GraduationCap, HeartPulse, Clapperboard,
  BriefcaseBusiness, Laptop, TrendingUp, Package, Pencil, Trash2, Download,
  CalendarDays, CircleHelp, ShieldCheck, Zap, Target, ChevronRight,
  Check, Sparkles, Sun, Moon, User, Mail, Phone, BadgeCheck
} from 'lucide-react'

const STORAGE_KEY = 'pocketwise_react_transactions_v1'
const PROFILE_KEY = 'pocketwise_react_profile_v1'
const THEME_KEY = 'pocketwise_react_theme_v1'

const defaultProfile = {
  name: 'My Wallet',
  accountType: 'Personal account',
  email: 'personal@pocketwise.app',
  phone: '+91 98765 43210',
  monthlyBudget: 25000,
  goal: 'Save 25% of monthly income consistently'
}

const categories = {
  Food: { icon: Utensils, color: 'orange' },
  Travel: { icon: Car, color: 'blue' },
  Shopping: { icon: ShoppingBag, color: 'pink' },
  Bills: { icon: Receipt, color: 'purple' },
  Education: { icon: GraduationCap, color: 'cyan' },
  Health: { icon: HeartPulse, color: 'green' },
  Entertainment: { icon: Clapperboard, color: 'violet' },
  Salary: { icon: BriefcaseBusiness, color: 'green' },
  Freelance: { icon: Laptop, color: 'blue' },
  Investment: { icon: TrendingUp, color: 'purple' },
  Other: { icon: Package, color: 'gray' }
}

const seed = [
  { id: 'a1', title: 'Monthly salary', amount: 42000, type: 'income', category: 'Salary', date: '2026-12-02', createdAt: 5 },
  { id: 'a2', title: 'Grocery shopping', amount: 1850, type: 'expense', category: 'Food', date: '2026-12-03', createdAt: 4 },
  { id: 'a3', title: 'Petrol refill', amount: 900, type: 'expense', category: 'Travel', date: '2026-12-05', createdAt: 3 },
  { id: 'a4', title: 'Online course', amount: 1299, type: 'expense', category: 'Education', date: '2026-12-07', createdAt: 2 },
  { id: 'a5', title: 'Freelance website', amount: 6500, type: 'income', category: 'Freelance', date: '2026-12-09', createdAt: 1 },
  { id: 'a6', title: 'Electricity bill', amount: 1450, type: 'expense', category: 'Bills', date: '2026-12-11', createdAt: 0 }
]

const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
const monthKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
const today = () => new Date().toISOString().slice(0, 10)

function readData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === null ? seed : JSON.parse(saved)
  } catch {
    return seed
  }
}

function readProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY)
    return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile
  } catch {
    return defaultProfile
  }
}

function readTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return saved === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function getInitials(name) {
  const clean = (name || '').trim()
  if (!clean || clean.toLowerCase() === 'my wallet') return 'PW'
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function IconTile({ category, size = 18 }) {
  const meta = categories[category] || categories.Other
  const Icon = meta.icon
  return <span className={`category-icon ${meta.color}`}><Icon size={size} /></span>
}

function App() {
  const [transactions, setTransactions] = useState(readData)
  const [profile, setProfile] = useState(readProfile)
  const [theme, setTheme] = useState(readTheme)
  const [modal, setModal] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toast, setToast] = useState('')
  const location = useLocation()

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)), [transactions])
  useEffect(() => localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)), [profile])
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
    document.documentElement.setAttribute('data-theme', theme)
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0f111a' : '#f6f7fb')
  }, [theme])
  useEffect(() => { setMobileOpen(false) }, [location.pathname])
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 2800)
      return () => clearTimeout(t)
    }
  }, [toast])

  const notify = message => setToast(message)
  const toggleTheme = () => setTheme(prev => {
    const next = prev === 'dark' ? 'light' : 'dark'
    notify(next === 'dark' ? 'Dark mode enabled.' : 'Light mode enabled.')
    return next
  })

  const addOrUpdate = data => {
    if (modal?.id)
      setTransactions(old => old.map(t => t.id === modal.id ? { ...t, ...data } : t))
    else
      setTransactions(old => [{ ...data, id: crypto.randomUUID?.() || String(Date.now()), createdAt: Date.now() }, ...old])
    setModal(null)
    notify(modal?.id ? 'Transaction updated successfully.' : 'Transaction added successfully.')
  }

  const remove = id => {
    if (window.confirm('Delete this transaction?')) {
      setTransactions(old => old.filter(t => t.id !== id))
      notify('Transaction deleted.')
    }
  }

  const saveProfile = updated => {
    setProfile(updated)
    notify('Profile details updated.')
  }

  const initials = getInitials(profile.name)
  const currentMonth = monthKey(new Date())
  const thisMonthExpenses = useMemo(
    () => transactions.filter(t => t.date.startsWith(currentMonth) && t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [transactions, currentMonth]
  )
  const totalBalance = useMemo(
    () => transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0),
    [transactions]
  )

  const handleNotificationClick = () => {
    if (profile.monthlyBudget > 0 && thisMonthExpenses > profile.monthlyBudget) {
      notify(`Heads up: this month's expenses (${money(thisMonthExpenses)}) exceed your ${money(profile.monthlyBudget)} budget.`)
      return
    }
    const count = transactions.filter(t => t.date.startsWith(currentMonth)).length
    notify(`All caught up — ${count} transaction${count === 1 ? '' : 's'} recorded this month.`)
  }

  const nav = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { to: '/reports', label: 'Reports', icon: ChartNoAxesCombined },
    { to: '/about', label: 'About', icon: Info },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Wallet size={22} /></div>
          <div>
            <b>PocketWise</b>
            <small>PERSONAL FINANCE</small>
          </div>
          <button type="button" className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          {nav.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.to === '/' && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-spark"><Sparkles size={16} /></div>
            <b>Build better habits</b>
            <p>Small savings today can make a big difference tomorrow.</p>
            <NavLink to="/reports">View insights <ChevronRight size={14} /></NavLink>
          </div>
          <NavLink to="/about" className="nav-link"><Settings size={18} /><span>App information</span></NavLink>
          <button
            type="button"
            className="profile profile-button"
            onClick={() => { setMobileOpen(false); setProfileOpen(true) }}
            aria-label="Open profile details"
          >
            <div className="avatar">{initials}</div>
            <div className="profile-meta">
              <b>{profile.name}</b>
              <small>{profile.accountType}</small>
            </div>
            <span className="online-dot" title="Active" />
          </button>
        </div>
      </aside>

      {mobileOpen && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="breadcrumb">
            Workspace <ChevronRight size={14} /> <b>{nav.find(n => n.to === location.pathname)?.label || 'Dashboard'}</b>
          </div>
          <div className="topbar-right">
            <span className="today-label">
              <CalendarDays size={15} /> {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to white mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <button type="button" className="icon-button notification" title="Notifications" aria-label="Notifications" onClick={handleNotificationClick}>
              <Bell size={18} />
              <i />
            </button>
            <button
              type="button"
              className="top-avatar"
              onClick={() => setProfileOpen(true)}
              aria-label="Open profile details"
              title={`${profile.name} · View profile`}
            >
              {initials}
            </button>
          </div>
        </header>

        <div className="page-wrap">
          <Routes>
            <Route path="/" element={<Dashboard transactions={transactions} profile={profile} onAdd={() => setModal({})} onEdit={t => setModal(t)} onDelete={remove} />} />
            <Route path="/transactions" element={<Transactions transactions={transactions} onAdd={() => setModal({})} onEdit={t => setModal(t)} onDelete={remove} />} />
            <Route path="/reports" element={<Reports transactions={transactions} />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Dashboard transactions={transactions} profile={profile} onAdd={() => setModal({})} onEdit={t => setModal(t)} onDelete={remove} />} />
          </Routes>
        </div>
      </main>

      {modal && <TransactionModal initial={modal.id ? modal : null} onClose={() => setModal(null)} onSave={addOrUpdate} />}
      {profileOpen && (
        <ProfileModal
          profile={profile}
          initials={initials}
          theme={theme}
          onToggleTheme={toggleTheme}
          totalBalance={totalBalance}
          transactionCount={transactions.length}
          monthExpenses={thisMonthExpenses}
          onSave={saveProfile}
          onClose={() => setProfileOpen(false)}
        />
      )}
      {toast && <div className="toast"><span><Check size={16} /></span>{toast}</div>}
    </div>
  )
}

function PageHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  )
}

function StatCard({ label, amount, note, icon: Icon, tone, trend }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}><Icon size={19} /></span>
      </div>
      <div className="stat-amount">{money(amount)}</div>
      <div className="stat-note">
        {trend && <span className="trend"><ArrowUpRight size={13} />{trend}</span>}
        {note}
      </div>
    </article>
  )
}

function Dashboard({ transactions, profile, onAdd, onEdit, onDelete }) {
  const [month, setMonth] = useState(monthKey(new Date()))
  const [query, setQuery] = useState('')
  const monthItems = useMemo(() => transactions.filter(t => t.date.startsWith(month)), [transactions, month])
  const income = monthItems.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = monthItems.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0)
  const recent = [...monthItems]
    .filter(t => t.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 5)
  const categoryTotals = Object.entries(
    monthItems.filter(t => t.type === 'expense').reduce((a, t) => (a[t.category] = (a[t.category] || 0) + t.amount, a), {})
  ).sort((a, b) => b[1] - a[1])
  const max = categoryTotals[0]?.[1] || 1
  const firstName = profile?.name && profile.name.toLowerCase() !== 'my wallet' ? profile.name.trim().split(/\s+/)[0] : ''
  const budgetPct = profile?.monthlyBudget > 0 ? Math.min(Math.round((expenses / profile.monthlyBudget) * 100), 100) : 0
  const overBudget = profile?.monthlyBudget > 0 && expenses > profile.monthlyBudget

  return (
    <>
      <PageHeading
        eyebrow="OVERVIEW"
        title={firstName ? `Good to see you, ${firstName} 👋` : 'Good to see you 👋'}
        subtitle="Here’s what’s happening with your money."
        action={<button type="button" className="button primary" onClick={onAdd}><Plus size={17} /> Add transaction</button>}
      />
      <div className="month-control">
        <CalendarDays size={16} />
        <span>Showing data for</span>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
      </div>
      <section className="stats-grid">
        <StatCard label="Total balance" amount={balance} note="Across all your transactions" icon={Wallet} tone="lavender" />
        <StatCard label="Income this month" amount={income} note="Money coming in" icon={ArrowDownRight} tone="mint" trend="Income" />
        <StatCard label="Expenses this month" amount={expenses} note={profile?.monthlyBudget > 0 ? `${Math.round((expenses / profile.monthlyBudget) * 100)}% of ${money(profile.monthlyBudget)} budget` : 'Money going out'} icon={ArrowUpRight} tone="rose" />
      </section>
      <section className="dashboard-grid">
        <div className="card transactions-card">
          <div className="card-heading">
            <div><h2>Recent transactions</h2><p>Your latest money activity</p></div>
            <NavLink to="/transactions" className="text-link">View all <ChevronRight size={15} /></NavLink>
          </div>
          <div className="table-toolbar">
            <div className="search-box">
              <Search size={16} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search transactions" />
            </div>
            <span className="result-count">{recent.length} records</span>
          </div>
          <TransactionTable items={recent} onEdit={onEdit} onDelete={onDelete} />
          {!recent.length && <EmptyState text="No transactions for this month. Add one to get started." />}
        </div>
        <div className="card category-card">
          <div className="card-heading">
            <div><h2>Spending breakdown</h2><p>Where your money goes</p></div>
            <span className="subtle-badge">This month</span>
          </div>
          {profile?.monthlyBudget > 0 && (
            <div className={`budget-meter ${overBudget ? 'over' : ''}`}>
              <div className="budget-meter-top">
                <span>Monthly budget</span>
                <b>{money(expenses)} / {money(profile.monthlyBudget)}</b>
              </div>
              <div className="progress-track">
                <span style={{ width: `${budgetPct}%` }} />
              </div>
            </div>
          )}
          {categoryTotals.length ? (
            <div className="category-breakdown">
              {categoryTotals.slice(0, 6).map(([name, value]) => (
                <div className="category-line" key={name}>
                  <div className="category-line-top">
                    <div className="category-label"><IconTile category={name} size={15} /><b>{name}</b></div>
                    <strong>{money(value)}</strong>
                  </div>
                  <div className="progress-track"><span style={{ width: `${value / max * 100}%` }} /></div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="Your category summary will appear here." />
          )}
          <div className="insight-box">
            <div className="insight-icon"><Zap size={17} /></div>
            <div>
              <b>Money tip</b>
              <p>Review your spending categories weekly to spot easy savings.</p>
            </div>
          </div>
        </div>
      </section>
      <div className="bottom-banner">
        <div className="banner-icon"><Target size={21} /></div>
        <div>
          <b>Every rupee has a purpose.</b>
          <p>{profile?.goal || 'Keep tracking your spending and stay in control of your financial goals.'}</p>
        </div>
        <NavLink to="/reports">Explore reports <ArrowUpRight size={15} /></NavLink>
      </div>
    </>
  )
}

function TransactionTable({ items, onEdit, onDelete }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr><th>TRANSACTION</th><th>DATE</th><th>CATEGORY</th><th>AMOUNT</th><th></th></tr>
        </thead>
        <tbody>
          {items.map(t => (
            <tr key={t.id}>
              <td>
                <div className="transaction-name">
                  <IconTile category={t.category} />
                  <div>
                    <b>{t.title}</b>
                    <small>{t.type === 'income' ? 'Income' : 'Expense'}</small>
                  </div>
                </div>
              </td>
              <td>{new Date(t.date + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
              <td><span className="category-pill">{t.category}</span></td>
              <td className={t.type === 'income' ? 'positive' : 'negative'}>{t.type === 'income' ? '+' : '−'}{money(t.amount)}</td>
              <td>
                <div className="row-actions">
                  <button type="button" title="Edit" aria-label={`Edit ${t.title}`} onClick={() => onEdit(t)}><Pencil size={15} /></button>
                  <button type="button" title="Delete" aria-label={`Delete ${t.title}`} onClick={() => onDelete(t.id)}><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EmptyState({ text }) {
  return (
    <div className="empty-state">
      <div><Wallet size={21} /></div>
      <p>{text}</p>
    </div>
  )
}

function Transactions({ transactions, onAdd, onEdit, onDelete }) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [category, setCategory] = useState('all')
  const [month, setMonth] = useState('all')

  const filtered = useMemo(
    () => transactions
      .filter(t => (type === 'all' || t.type === type) && (category === 'all' || t.category === category) && (month === 'all' || t.date.startsWith(month)) && (`${t.title} ${t.category}`.toLowerCase().includes(search.toLowerCase())))
      .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0)),
    [transactions, search, type, category, month]
  )

  const exportCSV = () => {
    if (!filtered.length) return alert('No transactions to export.')
    const rows = [['Description', 'Type', 'Category', 'Date', 'Amount'], ...filtered.map(t => [t.title, t.type, t.category, t.date, t.amount])]
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'pocketwise-transactions.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeading
        eyebrow="YOUR ACTIVITY"
        title="Transactions"
        subtitle="Review, search and manage all your income and expenses."
        action={<button type="button" className="button primary" onClick={onAdd}><Plus size={17} /> Add transaction</button>}
      />
      <div className="card all-transactions">
        <div className="filter-row">
          <div className="search-box wide-search">
            <Search size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by description or category" />
          </div>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {Object.keys(categories).map(c => <option key={c}>{c}</option>)}
          </select>
          <input aria-label="Filter by month" type="month" value={month === 'all' ? '' : month} onChange={e => setMonth(e.target.value || 'all')} />
          <button type="button" className="button outline" onClick={exportCSV}><Download size={16} /> Export</button>
        </div>
        <div className="list-summary">
          <b>{filtered.length} transactions</b>
          <span>Stored securely in this browser</span>
        </div>
        <TransactionTable items={filtered} onEdit={onEdit} onDelete={onDelete} />
        {!filtered.length && <EmptyState text="No matching transactions. Try changing your filters or add a transaction." />}
      </div>
    </>
  )
}

function Reports({ transactions }) {
  const [month, setMonth] = useState(monthKey(new Date()))
  const items = transactions.filter(t => t.date.startsWith(month))
  const inc = items.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const exp = items.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const cats = Object.entries(items.filter(t => t.type === 'expense').reduce((a, t) => (a[t.category] = (a[t.category] || 0) + t.amount, a), {})).sort((a, b) => b[1] - a[1])
  const max = cats[0]?.[1] || 1
  const now = new Date()
  const days = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
    const key = monthKey(d)
    const val = transactions.filter(t => t.date.startsWith(key) && t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { key, label: d.toLocaleDateString('en-IN', { month: 'short' }), val }
  })
  const maxDay = Math.max(...days.map(d => d.val), 1)

  return (
    <>
      <PageHeading
        eyebrow="YOUR FINANCES"
        title="Reports & insights"
        subtitle="Understand your money patterns and spending habits."
        action={<div className="month-select"><CalendarDays size={16} /><input type="month" value={month} onChange={e => setMonth(e.target.value)} /></div>}
      />
      <div className="stats-grid report-stats">
        <StatCard label="Total income" amount={inc} note="Selected month" icon={ArrowDownRight} tone="mint" />
        <StatCard label="Total expenses" amount={exp} note="Selected month" icon={ArrowUpRight} tone="rose" />
        <StatCard label="Net savings" amount={inc - exp} note="Income minus expenses" icon={TrendingUp} tone="lavender" />
      </div>
      <div className="report-grid">
        <div className="card report-card">
          <div className="card-heading">
            <div><h2>Expense trend</h2><p>Monthly spending over the last 6 months</p></div>
            <span className="legend"><i /> Expenses</span>
          </div>
          <div className="bar-chart">
            {days.map(d => (
              <div className="bar-column" key={d.key}>
                <b>{d.val ? money(d.val) : '—'}</b>
                <div className="bar-rail"><span style={{ height: `${Math.max(d.val / maxDay * 100, d.val ? 5 : 0)}%` }} /></div>
                <small>{d.label}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="card report-card">
          <div className="card-heading">
            <div><h2>Category analysis</h2><p>Selected month expense share</p></div>
          </div>
          {cats.length ? cats.map(([name, val]) => (
            <div className="analysis-row" key={name}>
              <div className="category-label"><IconTile category={name} size={15} /><b>{name}</b></div>
              <b>{money(val)}</b>
              <div className="progress-track"><span style={{ width: `${val / max * 100}%` }} /></div>
              <small>{Math.round(val / exp * 100)}% of expenses</small>
            </div>
          )) : <EmptyState text="No expense data for this month yet." />}
        </div>
      </div>
      <div className="card report-note">
        <div className="insight-icon"><Sparkles size={18} /></div>
        <div>
          <b>Your personal finance snapshot</b>
          <p>{exp === 0 ? 'Start recording expenses to get meaningful insights.' : inc >= exp ? `Great work! You have ${money(inc - exp)} remaining after this month's recorded expenses.` : `Your recorded expenses are ${money(exp - inc)} higher than income this month. Review your categories to find opportunities to save.`}</p>
        </div>
      </div>
    </>
  )
}

function About() {
  const features = [
    { icon: LayoutDashboard, title: 'Simple dashboard', text: 'Get a quick overview of your balance, income, expenses and recent activity.' },
    { icon: ArrowLeftRight, title: 'Transaction manager', text: 'Add, edit, delete, search and filter your daily transactions.' },
    { icon: ChartNoAxesCombined, title: 'Useful reports', text: 'Review category spending and monthly expense trends.' },
    { icon: ShieldCheck, title: 'Local data storage', text: 'Your transactions are saved in your browser. No account or database is needed.' }
  ]
  return (
    <>
      <PageHeading eyebrow="GET TO KNOW US" title="About PocketWise" subtitle="A simple space to make everyday money management easier." />
      <section className="about-hero">
        <div className="about-logo"><Wallet size={32} /></div>
        <div className="eyebrow">MONEY MANAGEMENT, MADE SIMPLE</div>
        <h2>Be mindful today.<br /><span>Be confident tomorrow.</span></h2>
        <p>PocketWise is a lightweight personal expense tracker designed to help you understand where your money goes. Record your transactions, explore your spending and build healthier financial habits — all in one place.</p>
        <div className="about-pills">
          <span><Check size={14} /> Easy to use</span>
          <span><Check size={14} /> No database</span>
          <span><Check size={14} /> Mobile friendly</span>
        </div>
      </section>
      <div className="section-heading"><div><h2>What you can do</h2><p>Everything you need to stay on top of your money.</p></div></div>
      <div className="features-grid">
        {features.map(f => (
          <article className="feature-card" key={f.title}>
            <div className="feature-icon"><f.icon size={20} /></div>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </article>
        ))}
      </div>
      <div className="about-foot">
        <div className="feature-icon"><CircleHelp size={20} /></div>
        <div>
          <b>Need a fresh start?</b>
          <p>You can clear your browser's site data to remove locally saved transactions. Export your records first if you want to keep a copy.</p>
        </div>
      </div>
      <p className="copyright">PocketWise · Built as an educational React + Vite project.</p>
    </>
  )
}

function ProfileModal({ profile, initials, theme, onToggleTheme, totalBalance, transactionCount, monthExpenses, onSave, onClose }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(profile)
  const [error, setError] = useState('')

  useEffect(() => {
    const handle = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [onClose])

  const update = (key, value) => setForm(old => ({ ...old, [key]: value }))
  const budget = Number(profile.monthlyBudget) || 0
  const budgetUsedPct = budget > 0 ? Math.min(Math.round((monthExpenses / budget) * 100), 100) : 0

  const submit = e => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Please enter a profile name.')
    if (form.monthlyBudget !== '' && (!Number.isFinite(Number(form.monthlyBudget)) || Number(form.monthlyBudget) < 0)) {
      return setError('Monthly budget must be zero or greater.')
    }
    onSave({
      ...form,
      name: form.name.trim(),
      accountType: form.accountType.trim() || 'Personal account',
      email: form.email.trim() || 'personal@pocketwise.app',
      phone: form.phone.trim() || 'Not provided',
      monthlyBudget: Number(form.monthlyBudget) || 0,
      goal: form.goal.trim() || defaultProfile.goal
    })
    setError('')
    setEditing(false)
  }

  return (
    <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
        <div className="modal-header">
          <div>
            <div className="eyebrow">{editing ? 'EDIT PROFILE' : 'ACCOUNT PROFILE'}</div>
            <h2 id="profile-modal-title">{editing ? 'Update your details' : profile.name}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close profile modal"><X size={19} /></button>
        </div>

        {!editing ? (
          <>
            <div className="profile-hero">
              <div className="profile-hero-avatar">{initials}</div>
              <div className="profile-hero-info">
                <div className="profile-name-row">
                  <strong>{profile.name}</strong>
                  <span className="status-pill"><BadgeCheck size={13} /> Active</span>
                </div>
                <p>{profile.accountType}</p>
              </div>
              <button type="button" className="button outline btn-sm" onClick={() => { setForm(profile); setEditing(true) }}>
                <Pencil size={14} /> Edit
              </button>
            </div>

            <div className="profile-stats">
              <div className="profile-stat">
                <span>Total balance</span>
                <b>{money(totalBalance)}</b>
              </div>
              <div className="profile-stat">
                <span>Transactions</span>
                <b>{transactionCount}</b>
              </div>
              <div className="profile-stat">
                <span>Monthly budget</span>
                <b>{budget > 0 ? money(budget) : 'Not set'}</b>
              </div>
            </div>

            {budget > 0 && (
              <div className={`budget-meter ${monthExpenses > budget ? 'over' : ''}`}>
                <div className="budget-meter-top">
                  <span>This month&apos;s spending</span>
                  <b>{money(monthExpenses)} ({Math.round((monthExpenses / budget) * 100)}%)</b>
                </div>
                <div className="progress-track">
                  <span style={{ width: `${budgetUsedPct}%` }} />
                </div>
              </div>
            )}

            <div className="profile-details">
              <div className="detail-row">
                <span className="detail-icon"><User size={15} /></span>
                <div><small>Display name</small><b>{profile.name}</b></div>
              </div>
              <div className="detail-row">
                <span className="detail-icon"><Mail size={15} /></span>
                <div><small>Email address</small><b>{profile.email}</b></div>
              </div>
              <div className="detail-row">
                <span className="detail-icon"><Phone size={15} /></span>
                <div><small>Phone</small><b>{profile.phone}</b></div>
              </div>
              <div className="detail-row">
                <span className="detail-icon"><Target size={15} /></span>
                <div><small>Financial goal</small><b>{profile.goal}</b></div>
              </div>
            </div>

            <div className="theme-row">
              <div>
                <b>Appearance</b>
                <small>{theme === 'dark' ? 'Dark mode is active' : 'White (light) mode is active'}</small>
              </div>
              <button type="button" className="theme-toggle" onClick={onToggleTheme}>
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
              </button>
            </div>

            <div className="modal-actions">
              <button type="button" className="button primary" onClick={onClose}>Done</button>
            </div>
          </>
        ) : (
          <form onSubmit={submit}>
            <div className="form-two">
              <label>
                Full name
                <input autoFocus maxLength="40" value={form.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Aarav Sharma" />
              </label>
              <label>
                Account type
                <input maxLength="30" value={form.accountType} onChange={e => update('accountType', e.target.value)} placeholder="Personal account" />
              </label>
            </div>
            <div className="form-two">
              <label>
                Email
                <input type="email" maxLength="60" value={form.email} onChange={e => update('email', e.target.value)} placeholder="name@example.com" />
              </label>
              <label>
                Phone
                <input maxLength="24" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+91 98765 43210" />
              </label>
            </div>
            <label>
              Monthly budget target (₹)
              <input type="number" min="0" step="100" value={form.monthlyBudget} onChange={e => update('monthlyBudget', e.target.value)} placeholder="25000" />
            </label>
            <label>
              Financial goal
              <input maxLength="80" value={form.goal} onChange={e => update('goal', e.target.value)} placeholder="Save 25% of monthly income consistently" />
            </label>
            {error && <div className="form-error">{error}</div>}
            <div className="modal-actions">
              <button type="button" className="button outline" onClick={() => { setError(''); setEditing(false) }}>Cancel</button>
              <button type="submit" className="button primary"><Check size={16} /> Save profile</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function TransactionModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    amount: initial?.amount || '',
    type: initial?.type || 'expense',
    category: initial?.category || 'Food',
    date: initial?.date || today()
  })
  const [error, setError] = useState('')
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }))
  const submit = e => {
    e.preventDefault()
    if (!form.title.trim()) return setError('Please enter a description.')
    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) return setError('Enter an amount greater than zero.')
    onSave({ ...form, title: form.title.trim(), amount: Number(form.amount) })
  }

  useEffect(() => {
    const handle = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [onClose])

  return (
    <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-header">
          <div>
            <div className="eyebrow">{initial ? 'UPDATE RECORD' : 'NEW RECORD'}</div>
            <h2>{initial ? 'Edit transaction' : 'Add transaction'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close modal"><X size={19} /></button>
        </div>
        <label>Description<input autoFocus maxLength="60" placeholder="e.g. Grocery shopping" value={form.title} onChange={e => update('title', e.target.value)} /></label>
        <div className="form-two">
          <label>Amount (₹)<input type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={e => update('amount', e.target.value)} /></label>
          <label>Type<select value={form.type} onChange={e => update('type', e.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select></label>
        </div>
        <div className="form-two">
          <label>Category<select value={form.category} onChange={e => update('category', e.target.value)}>{Object.keys(categories).map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Date<input type="date" value={form.date} onChange={e => update('date', e.target.value)} /></label>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="button outline" onClick={onClose}>Cancel</button>
          <button className="button primary" type="submit"><Check size={16} />{initial ? 'Save changes' : 'Save transaction'}</button>
        </div>
      </form>
    </div>
  )
}

export default App
