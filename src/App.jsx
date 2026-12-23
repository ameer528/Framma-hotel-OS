import React, { useEffect, useState } from 'react'
import { NavLink, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Menu, Bell, Plus, Download, X } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'
import { schemas, seed, day } from './data'

const KEY = 'framma-v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || seed() } catch { return seed() } }
const money = n => '₦' + Number(n || 0).toLocaleString('en-NG')
const sum = (a, f) => a.reduce((t, x) => t + Number(f(x) || 0), 0)
const signed = p => (p.dept === 'Refund' ? -1 : 1) * Number(p.amount)
const live = r => !['Cancelled', 'No Show', 'Checked Out'].includes(r.status)
const balance = (db, r) => {
  const room = db.rooms.find(x => x.name === r.room)
  const nights = Math.max(1, Math.round((new Date(r.out) - new Date(r.in)) / 864e5))
  return nights * (room?.rate || 0) - sum(db.payments.filter(p => p.res === r.id), signed)
}
const access = { Receptionist: ['reservations', 'rooms', 'guests', 'frontdesk', 'requests', 'tables'], Accountant: ['payments', 'expenses', 'invoices', 'reports'], Housekeeper: ['housekeeping', 'rooms'], 'Restaurant Staff': ['menu', 'orders', 'tables'], 'Maintenance Staff': ['maintenance'] }
const extra = { dashboard: ['Dashboard', 'Overview'], frontdesk: ['Front desk', 'Operations'], reports: ['Reports', 'Business'], settings: ['Settings', 'Configuration'], logs: ['Audit logs', 'Configuration'] }
const pages = [['dashboard', ...extra.dashboard], ...Object.entries(schemas).map(([k, s]) => [k, s.title, s.group]), ...Object.entries(extra).slice(1).map(([k, v]) => [k, ...v])]

function csv(name, rows) {
  if (!rows.length) return alert('No records to export.')
  const keys = [...new Set(rows.flatMap(Object.keys))]
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"' }
  const url = URL.createObjectURL(new Blob(['\ufeff' + [keys, ...rows.map(r => keys.map(k => r[k]))].map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
  Object.assign(document.createElement('a'), { href: url, download: name + '.csv' }).click()
  URL.revokeObjectURL(url)
}

function Table({ cols, rows, onRow, actions }) {
  if (!rows.length) return <p className="card">No records found. Add one or change your filters.</p>
  return <div className="card scroll"><table><thead><tr>{cols.map(c => <th key={c.k}>{c.label}</th>)}<th /></tr></thead>
    <tbody>{rows.map(r => <tr key={r.id}>{cols.map(c => <td key={c.k}>{c.k.match(/amount|price|rate|cost/) ? money(r[c.k]) : r[c.k]}</td>)}
      <td>{onRow && <button onClick={() => onRow(r)}>Open</button>}{actions?.(r)}</td></tr>)}</tbody></table></div>
}

function Records({ id, db, save }) {
  const s = schemas[id]
  const [q, setQ] = useState(''), [status, setStatus] = useState(''), [date, setDate] = useState(''), [type, setType] = useState(''), [form, setForm] = useState(null), [error, setError] = useState('')
  const statusField = s.fields.find(f => f.k === 'status')
  const rows = db[id].filter(r => JSON.stringify(r).toLowerCase().includes(q.toLowerCase())
    && (!status || r.status === status) && (!date || r.date === date || (r.in <= date && r.out >= date))
    && (!type || db.rooms.find(x => x.name === (id === 'rooms' ? r.name : r.room))?.type === type))
  const options = f => f.type[0] === '@' ? db[f.type.slice(1)].map(x => f.type === '@reservations' ? x.id : x.name) : f.type.split(',')
  const open = r => { setError(''); setForm(r || Object.fromEntries(s.fields.map(f => [f.k, f.type === 'date' ? day() : f.type.includes(',') ? options(f)[0] : '']))) }
  const submit = e => {
    e.preventDefault()
    if (id === 'reservations') {
      if (form.out <= form.in) return setError('Check-out must be after check-in.')
      if (live(form) && db.reservations.some(r => r.id !== form.id && live(r) && r.room === form.room && form.in < r.out && r.in < form.out)) return setError('That room is already booked for those dates.')
    }
    const row = { ...form, id: form.id || `${id === 'reservations' ? 'BK' : id.slice(0, 2).toUpperCase()}-${Date.now()}` }
    save({ [id]: form.id ? db[id].map(r => r.id === row.id ? row : r) : [row, ...db[id]] }, `${form.id ? 'Updated' : 'Added'} ${s.title}: ${row.name || row.guest || row.room || row.id}`)
    setForm(null)
  }
  const remove = () => { if (confirm('Delete this record? This cannot be undone.')) { save({ [id]: db[id].filter(r => r.id !== form.id) }, `Deleted from ${s.title}: ${form.id}`); setForm(null) } }
  const history = id === 'guests' && form?.id ? db.reservations.filter(r => r.guest === form.name) : []
  return <>
    <div className="bar">
      <input placeholder="Search records" value={q} onChange={e => setQ(e.target.value)} />
      {statusField && <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{options(statusField).map(o => <option key={o}>{o}</option>)}</select>}
      {s.fields.some(f => f.type === 'date') && <input type="date" aria-label="Date" value={date} onChange={e => setDate(e.target.value)} />}
      {['rooms', 'reservations'].includes(id) && <select aria-label="Room type" value={type} onChange={e => setType(e.target.value)}><option value="">All room types</option>{options(schemas.rooms.fields[1]).map(o => <option key={o}>{o}</option>)}</select>}
      <button onClick={() => csv(id, rows)}><Download size={15} /> Export CSV</button>
      <button className="primary" onClick={() => open()}><Plus size={15} /> Add</button>
    </div>
    <Table cols={s.fields.slice(0, 5)} rows={rows} onRow={open} />
    {form && <div className="overlay center"><form className="modal" onSubmit={submit}>
      <header><h2>{form.id ? 'Edit record' : 'New record'}</h2><button type="button" aria-label="Close" onClick={() => setForm(null)}><X size={16} /></button></header>
      {s.fields.map((f, i) => <label key={f.k}>{f.label}
        {f.type[0] === '@' || f.type.includes(',')
          ? <select required={i < 2 && f.k !== 'res'} value={form[f.k] || ''} onChange={e => setForm({ ...form, [f.k]: e.target.value })}><option value="">Select</option>{options(f).map(o => <option key={o}>{o}</option>)}</select>
          : <input type={f.type} min={f.type === 'number' ? 0 : undefined} required={i < 2 || f.type === 'date'} value={form[f.k] ?? ''} onChange={e => setForm({ ...form, [f.k]: e.target.value })} />}
      </label>)}
      {id === 'reservations' && form.room && <p>Balance due (saved dates and room): <b>{money(balance(db, form))}</b></p>}
      {history.length > 0 && <p>Visits: {history.length}. Total paid: {money(sum(db.payments.filter(p => history.some(h => h.id === p.res)), signed))}. Bookings: {history.map(h => `${h.in} (${h.status})`).join(', ')}</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <footer>{form.id && <button type="button" onClick={remove}>Delete</button>}<button className="primary">Save record</button></footer>
    </form></div>}
  </>
}

function FrontDesk({ db, save }) {
  const move = (r, status) => {
    const due = balance(db, r), out = status === 'Checked Out'
    if (!out && db.rooms.find(x => x.name === r.room)?.status !== 'Available' && db.rooms.find(x => x.name === r.room)?.status !== 'Reserved') return alert('This room is not ready. Update its status on the Rooms page first.')
    if (!confirm(`${out ? 'Check out' : 'Check in'} ${r.guest}?${due > 0 ? ' Outstanding balance: ' + money(due) : ''}`)) return
    save({
      reservations: db.reservations.map(x => x.id === r.id ? { ...x, status } : x),
      rooms: db.rooms.map(x => x.name === r.room ? { ...x, status: out ? 'Cleaning' : 'Occupied' } : x),
      ...(out && { housekeeping: [{ id: 'H-' + Date.now(), room: r.room, task: 'Checkout cleaning', priority: 'High', date: day(), status: 'Pending' }, ...db.housekeeping] })
    }, `${r.guest} ${status.toLowerCase()} (Room ${r.room})`)
  }
  const cols = schemas.reservations.fields.slice(0, 5)
  return <>
    <h2>Arrivals due</h2><Table cols={cols} rows={db.reservations.filter(r => r.status === 'Confirmed' && r.in <= day() && r.out > day())} actions={r => <button onClick={() => move(r, 'Checked In')}>Check in</button>} />
    <h2>In house</h2><Table cols={cols} rows={db.reservations.filter(r => r.status === 'Checked In')} actions={r => <button onClick={() => move(r, 'Checked Out')}>Check out</button>} />
  </>
}

const Chart = ({ title, data }) => <div className="card"><h2>{title}</h2><ResponsiveContainer width="100%" height={230}><BarChart data={data}><XAxis dataKey="n" fontSize={11} /><YAxis fontSize={11} width={55} /><Tooltip /><Bar dataKey="v" fill="#0f6b55" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div>

function Overview({ db, report }) {
  const go = useNavigate()
  const [from, setFrom] = useState(day(-30)), [to, setTo] = useState(day())
  const within = a => report ? a.filter(x => (x.date || x.in) >= from && (x.date || x.in) <= to) : a
  const pay = within(db.payments), revenue = sum(pay, signed), spent = sum(within(db.expenses), x => x.amount)
  const occupied = db.rooms.filter(r => r.status === 'Occupied').length
  const stats = [['Total revenue', money(revenue), 'payments'], ['Expenses', money(spent), 'expenses'], ['Occupancy', Math.round(occupied / (db.rooms.length || 1) * 100) + '%', 'rooms'], ['Available rooms', db.rooms.filter(r => r.status === 'Available').length, 'rooms'], ['Occupied rooms', occupied, 'rooms'], ['Active reservations', db.reservations.filter(live).length, 'reservations'], ["Today's arrivals", db.reservations.filter(r => r.in === day() && live(r)).length, 'frontdesk'], ["Today's departures", db.reservations.filter(r => r.out === day() && r.status === 'Checked In').length, 'frontdesk'], ['Pending payments', money(sum(db.reservations.filter(live), r => Math.max(0, balance(db, r)))), 'reservations']]
  return <>
    {report ? <div className="bar"><input type="date" aria-label="From" value={from} onChange={e => setFrom(e.target.value)} /><input type="date" aria-label="To" value={to} onChange={e => setTo(e.target.value)} />
      {['payments', 'expenses', 'reservations', 'orders', 'housekeeping', 'guests', 'staff'].map(k => <button key={k} onClick={() => csv(k + '-report', ['guests', 'staff'].includes(k) ? db[k] : within(db[k]))}>{schemas[k].title} CSV</button>)}</div>
      : <div className="bar">{[['New reservation', 'reservations'], ['Check in or out', 'frontdesk'], ['Restaurant order', 'orders'], ['Housekeeping task', 'housekeeping'], ['Record payment', 'payments']].map(([l, p]) => <button key={l} onClick={() => go('/' + p)}>{l}</button>)}</div>}
    <div className="stats">{stats.map(([l, v, p]) => <button className="stat" key={l} onClick={() => go('/' + p)}><span>{l}</span><strong>{v}</strong></button>)}</div>
    <div className="grid">
      <Chart title="Revenue, last 7 days (₦)" data={[6, 5, 4, 3, 2, 1, 0].map(i => ({ n: day(-i).slice(5), v: sum(db.payments.filter(p => p.date === day(-i)), signed) }))} />
      <Chart title="Revenue by department (₦)" data={['Room', 'Restaurant', 'Room Service', 'Other'].map(n => ({ n, v: sum(pay.filter(p => p.dept === n), p => p.amount) }))} />
    </div>
    <h2>Recent reservations</h2><Table cols={schemas.reservations.fields.slice(0, 5)} rows={db.reservations.slice(0, 5)} />
  </>
}

export default function App() {
  const [db, setDb] = useState(load), [open, setOpen] = useState(false), [bell, setBell] = useState(false), [role, setRole] = useState('Admin'), [find, setFind] = useState('')
  const path = useLocation().pathname.slice(1)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)) }, [db])
  const save = (patch, message) => setDb(d => ({ ...d, ...patch, logs: [{ id: 'L-' + Date.now(), time: new Date().toLocaleString(), message }, ...d.logs].slice(0, 100) }))
  const allowed = pages.filter(([k]) => k === 'dashboard' || !access[role] || access[role].includes(k))
  const alerts = [...db.inventory.filter(i => +i.qty <= +i.min).map(i => `Low stock: ${i.name}`), ...db.invoices.filter(i => i.status === 'Unpaid').map(i => `Unpaid invoice: ${i.guest}`), ...db.logs.slice(0, 6).map(l => l.message)]
  const element = k => k === 'dashboard' || k === 'reports' ? <Overview key={k} db={db} report={k === 'reports'} />
    : k === 'frontdesk' ? <FrontDesk db={db} save={save} />
    : k === 'logs' ? <Table cols={[{ k: 'time', label: 'Time' }, { k: 'message', label: 'Activity' }]} rows={db.logs} />
    : k === 'settings' ? <form className="card settings" onSubmit={e => { e.preventDefault(); save({ settings: Object.fromEntries(new FormData(e.target)) }, 'Updated settings'); alert('Settings saved.') }}>
      {[['name', 'Property name'], ['city', 'Location'], ['phone', 'Hotel phone'], ['policy', 'Booking policy']].map(([n, l]) => <label key={n}>{l}<input name={n} defaultValue={db.settings[n]} /></label>)}
      <button className="primary">Save settings</button><button type="button" onClick={() => confirm('Reset all demo data?') && setDb(seed())}>Reset demo data</button></form>
    : <Records key={k} id={k} db={db} save={save} />
  return <div className="shell">
    {open && <div className="overlay" onClick={() => setOpen(false)} />}
    <aside className={open ? 'open' : ''}>
      <div className="brand">FRAMMA<small>HOTEL OS</small></div>
      <div className="property">{db.settings.name}<small>{db.settings.city}</small></div>
      {['Overview', 'Operations', 'Business', 'Configuration'].map(g => <nav key={g}>{allowed.some(p => p[2] === g) && <h4>{g}</h4>}{allowed.filter(p => p[2] === g).map(([k, t]) => <NavLink key={k} to={'/' + k} onClick={() => setOpen(false)}>{t}</NavLink>)}</nav>)}
    </aside>
    <main>
      <div className="top">
        <button className="burger" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={18} /></button>
        <FindBox find={find} setFind={setFind} allowed={allowed} />
        <button onClick={() => setBell(!bell)} aria-label="Notifications"><Bell size={16} /> {alerts.length}</button>
        <select aria-label="Demo role" value={role} onChange={e => setRole(e.target.value)}>{['Admin', 'Manager', ...Object.keys(access)].map(r => <option key={r}>{r}</option>)}</select>
      </div>
      {bell && <ul className="card">{alerts.map((a, i) => <li key={i}>{a}</li>)}</ul>}
      <p className="demo">Demonstration environment. Data stays in this browser; role menus are not real security. {day()}</p>
      <h1>{pages.find(p => p[0] === path)?.[1]}</h1>
      <Routes>{allowed.map(([k]) => <Route key={k} path={'/' + k} element={element(k)} />)}<Route path="*" element={<Navigate to="/dashboard" replace />} /></Routes>
    </main>
  </div>
}

function FindBox({ find, setFind, allowed }) {
  const go = useNavigate()
  return <><input list="pages" placeholder="Go to a page" value={find} onChange={e => { const hit = allowed.find(p => p[1] === e.target.value); if (hit) { go('/' + hit[0]); setFind('') } else setFind(e.target.value) }} /><datalist id="pages">{allowed.map(p => <option key={p[0]} value={p[1]} />)}</datalist></>
}
