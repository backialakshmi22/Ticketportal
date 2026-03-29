import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([])
  const [filter,  setFilter]  = useState({ search:'', category:'', priority:'', status:'' })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const admin = JSON.parse(localStorage.getItem('adminUser') || '{}')

  const CATEGORIES = ['Server Issues','Login Problems','Database Errors','Network Issues','UI Bugs','Performance','Security','Other']

  useEffect(() => { fetchTickets() }, [])

  const fetchTickets = async () => {
    try {
      const res = await api.get('/admin/tickets')
      setTickets(res.data)
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear()
        navigate('/admin/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const publishTicket = async (id) => {
    await api.patch(`/admin/tickets/${id}/publish`)
    fetchTickets()
  }

  const unpublishTicket = async (id) => {
    await api.patch(`/admin/tickets/${id}/unpublish`)
    fetchTickets()
  }

  const deleteTicket = async (id) => {
    if (!window.confirm('Delete this ticket?')) return
    await api.delete(`/admin/tickets/${id}`)
    fetchTickets()
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await api.post('/admin/tickets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      alert(res.data.message)
      fetchTickets()
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed')
    }
    e.target.value = ''
  }

  const logout = () => { localStorage.clear(); navigate('/admin/login') }

  const filtered = tickets.filter(t => {
    return (
      t.subject.toLowerCase().includes(filter.search.toLowerCase()) &&
      (!filter.category || t.category === filter.category) &&
      (!filter.priority || t.priority === filter.priority) &&
      (!filter.status   || t.status   === filter.status)
    )
  })

  const stats = {
    total:     tickets.length,
    published: tickets.filter(t => t.status === 'published').length,
    draft:     tickets.filter(t => t.status === 'draft').length,
    high:      tickets.filter(t => t.priority === 'High').length,
  }

  const badge = (text, type) => {
    const styles = {
      published: { background:'#064e3b', color:'#6ee7b7' },
      draft:     { background:'#3b2f0a', color:'#fde68a' },
      High:      { background:'#4a1414', color:'#fca5a5' },
      Medium:    { background:'#1e3a5f', color:'#93c5fd' },
      Low:       { background:'#064e3b', color:'#6ee7b7' },
    }
    const s = styles[text] || { background:'#21262d', color:'#8b949e' }
    return (
      <span style={{ ...s, padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500 }}>
        {text}
      </span>
    )
  }

  return (
    <div style={{ background:'#0d1117', minHeight:'100vh' }}>
      {/* Navbar */}
      <nav style={{ background:'#010409', borderBottom:'1px solid #30363d', padding:'0 24px', height:56, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ fontSize:16, fontWeight:700 }}>
          <span style={{ color:'#58a6ff' }}>Ticket</span>
          <span style={{ color:'#e6edf3' }}>Track Pro</span>
        </div>
        <div style={{ display:'flex', gap:20, alignItems:'center' }}>
          <Link to="/admin" style={{ color:'#e6edf3', textDecoration:'none', fontSize:13 }}>Dashboard</Link>
          <Link to="/admin/create" style={{ color:'#8b949e', textDecoration:'none', fontSize:13 }}>+ Create</Link>
          <Link to="/admin/upload" style={{ color:'#8b949e', textDecoration:'none', fontSize:13 }}>Upload</Link>
          <Link to="/admin/users" style={{ color:'#8b949e', textDecoration:'none', fontSize:13 }}>Users</Link>
          <span style={{ fontSize:12, color:'#58a6ff' }}>{admin.username}</span>
          <button onClick={logout} style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'5px 14px', borderRadius:6, fontSize:12, cursor:'pointer' }}>
            Logout
          </button>
        </div>
      </nav>

      <div style={{ maxWidth:1200, margin:'0 auto', padding:24 }}>
        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
          {[
            { label:'Total',     value:stats.total,     color:'#58a6ff' },
            { label:'Published', value:stats.published, color:'#3fb950' },
            { label:'Draft',     value:stats.draft,     color:'#d29922' },
            { label:'High Pri',  value:stats.high,      color:'#f85149' },
          ].map(s => (
            <div key={s.label} style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:'16px 20px', textAlign:'center' }}>
              <div style={{ fontSize:28, fontWeight:700, color:s.color }}>{s.value}</div>
              <div style={{ fontSize:12, color:'#8b949e', marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Action bar */}
        <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
          <div style={{ fontSize:18, fontWeight:600, color:'#e6edf3', flex:1 }}>All Tickets</div>
          <Link to="/admin/create">
            <button style={{ background:'#1d6ae5', color:'#fff', border:'none', padding:'9px 18px', borderRadius:6, fontSize:13, cursor:'pointer', fontWeight:500 }}>
              + Create ticket
            </button>
          </Link>
          <label style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'8px 16px', borderRadius:6, fontSize:13, cursor:'pointer' }}>
            Upload CSV/Excel
            <input type="file" accept=".csv,.xlsx,.xls" style={{ display:'none' }} onChange={handleFileUpload} />
          </label>
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:14 }}>
          <input
            placeholder="Search by subject..."
            value={filter.search}
            onChange={e => setFilter({...filter, search:e.target.value})}
            style={{ flex:1, minWidth:200, background:'#161b22', border:'1px solid #30363d', borderRadius:6, padding:'8px 12px', color:'#e6edf3', fontSize:13, outline:'none' }}
          />
          <select value={filter.category} onChange={e => setFilter({...filter, category:e.target.value})}
            style={{ background:'#161b22', border:'1px solid #30363d', borderRadius:6, padding:'8px 12px', color:'#e6edf3', fontSize:13 }}>
            <option value="">All categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={filter.priority} onChange={e => setFilter({...filter, priority:e.target.value})}
            style={{ background:'#161b22', border:'1px solid #30363d', borderRadius:6, padding:'8px 12px', color:'#e6edf3', fontSize:13 }}>
            <option value="">All priorities</option>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
          <select value={filter.status} onChange={e => setFilter({...filter, status:e.target.value})}
            style={{ background:'#161b22', border:'1px solid #30363d', borderRadius:6, padding:'8px 12px', color:'#e6edf3', fontSize:13 }}>
            <option value="">All status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>

        {/* Table */}
        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, overflow:'hidden' }}>
          {loading ? (
            <div style={{ padding:40, textAlign:'center', color:'#8b949e' }}>Loading tickets...</div>
          ) : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr style={{ background:'#161b22' }}>
                    {['Ticket No','Date','Category','Subject','Priority','Status','Actions'].map(h => (
                      <th key={h} style={{ padding:'10px 14px', textAlign:'left', color:'#8b949e', fontWeight:500, borderBottom:'1px solid #30363d' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding:32, textAlign:'center', color:'#8b949e' }}>No tickets found</td></tr>
                  ) : filtered.map(t => (
                    <tr key={t.id} style={{ borderBottom:'1px solid #21262d' }}>
                      <td style={{ padding:'12px 14px', color:'#58a6ff', fontFamily:'monospace' }}>{t.ticket_no}</td>
                      <td style={{ padding:'12px 14px', color:'#8b949e' }}>{t.date}</td>
                      <td style={{ padding:'12px 14px', color:'#8b949e', fontSize:12 }}>{t.category}</td>
                      <td style={{ padding:'12px 14px', color:'#e6edf3', maxWidth:220 }}>{t.subject}</td>
                      <td style={{ padding:'12px 14px' }}>{badge(t.priority, 'priority')}</td>
                      <td style={{ padding:'12px 14px' }}>{badge(t.status, 'status')}</td>
                      <td style={{ padding:'12px 14px' }}>
                        <div style={{ display:'flex', gap:6 }}>
                          <Link to={`/admin/edit/${t.id}`}>
                            <button style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'4px 10px', borderRadius:6, fontSize:12, cursor:'pointer' }}>Edit</button>
                          </Link>
                          {t.status === 'draft' ? (
                            <button onClick={() => publishTicket(t.id)} style={{ background:'#2ea043', border:'none', color:'#fff', padding:'4px 10px', borderRadius:6, fontSize:12, cursor:'pointer' }}>Publish</button>
                          ) : (
                            <button onClick={() => unpublishTicket(t.id)} style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'4px 10px', borderRadius:6, fontSize:12, cursor:'pointer' }}>Unpublish</button>
                          )}
                          <button onClick={() => deleteTicket(t.id)} style={{ background:'transparent', border:'1px solid #f85149', color:'#f85149', padding:'4px 10px', borderRadius:6, fontSize:12, cursor:'pointer' }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}