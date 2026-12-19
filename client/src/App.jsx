import { useEffect, useState } from 'react'
import './App.css'

const API = 'http://localhost:5000/api'
const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected']
const COLORS = ['#4f46e5', '#0891b2', '#db2777', '#ea580c', '#059669', '#7c3aed']

// One helper for all API calls (adds the JWT token when we have one)
async function request(path, method = 'GET', body, token) {
  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Something went wrong')
  return data
}

const avatarColor = (name = '') => COLORS[name.charCodeAt(0) % COLORS.length] || COLORS[0]

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await request(`/auth/${mode}`, 'POST', form)
      const token = data.token || data.data?.token
      if (!token) throw new Error('No token received from server')
      onLogin(token)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="logo" style={{ margin: '0 auto' }}>J</div>
        <h1>JobTrack</h1>
        <p>Track every application, from Applied to Offer.</p>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        {mode === 'register' && (
          <input placeholder="Full name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        )}
        <input type="email" placeholder="Email address" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input type="password" placeholder="Password (min 6 characters)" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        {error && <p className="error">{error}</p>}
        <button disabled={loading}>
          {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
        </button>
        <p className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
          {mode === 'login' ? "New here? Create an account" : 'Already have an account? Login'}
        </p>
      </form>
    </div>
  )
}

function Dashboard({ token, onLogout }) {
  const [jobs, setJobs] = useState([])
  const [form, setForm] = useState({ company: '', role: '', status: 'Applied', notes: '' })
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const loadJobs = async () => {
    try {
      const data = await request('/jobs', 'GET', null, token)
      setJobs(Array.isArray(data) ? data : data.jobs || data.data || [])
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { loadJobs() }, [])

  const addJob = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await request('/jobs', 'POST', form, token)
      setForm({ company: '', role: '', status: 'Applied', notes: '' })
      loadJobs()
    } catch (err) {
      setError(err.message)
    }
  }

  const updateStatus = async (id, status) => {
    try { await request(`/jobs/${id}`, 'PUT', { status }, token); loadJobs() }
    catch (err) { setError(err.message) }
  }

  const removeJob = async (id) => {
    if (!window.confirm('Delete this application?')) return
    try { await request(`/jobs/${id}`, 'DELETE', null, token); loadJobs() }
    catch (err) { setError(err.message) }
  }

  const visible = jobs.filter((j) =>
    (filter === 'All' || j.status === filter) &&
    j.company.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <nav className="nav">
        <div className="brand"><span className="logo">J</span> JobTrack</div>
        <button className="ghost" onClick={onLogout}>Logout</button>
      </nav>

      <div className="dash">
        <div className="hero">
          <h2>My Applications</h2>
          <p>Keep all your job applications in one place.</p>
        </div>

        <div className="stats">
          <div className="stat"><b>{jobs.length}</b><span>Total</span></div>
          {STATUSES.map((s) => (
            <div key={s} className={`stat ${s}`}>
              <b>{jobs.filter((j) => j.status === s).length}</b>
              <span>{s}</span>
            </div>
          ))}
        </div>

        <form className="panel" onSubmit={addJob}>
          <h3>Add new application</h3>
          <div className="form-grid">
            <input placeholder="Company" value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })} required />
            <input placeholder="Role" value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })} required />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <input placeholder="Notes (optional)" value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <button>Add</button>
          </div>
        </form>

        {error && <p className="error">{error}</p>}

        <div className="toolbar">
          <input placeholder="Search by company..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        {visible.length === 0 && <div className="empty">No applications found. Add your first one above.</div>}

        {visible.map((job) => (
          <div key={job._id} className="job-card">
            <div className="avatar" style={{ background: avatarColor(job.company) }}>
              {job.company.charAt(0).toUpperCase()}
            </div>
            <div className="job-info">
              <h4>{job.company}</h4>
              <p className="role">{job.role}</p>
              <p className="meta">
                {formatDate(job.appliedDate || job.createdAt)}
                {job.notes ? ` · ${job.notes}` : ''}
              </p>
            </div>
            <span className={`badge ${job.status}`}>{job.status}</span>
            <div className="actions">
              <select value={job.status} onChange={(e) => updateStatus(job._id, e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="danger" onClick={() => removeJob(job._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))

  const login = (t) => { localStorage.setItem('token', t); setToken(t) }
  const logout = () => { localStorage.removeItem('token'); setToken(null) }

  return token ? <Dashboard token={token} onLogout={logout} /> : <AuthForm onLogin={login} />
}