import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'

export default function UserManagement() {
  const [users,   setUsers]   = useState([])
  const [groups,  setGroups]  = useState([])
  const [tab,     setTab]     = useState('individual')
  const [search,  setSearch]  = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/admin/users').then(r => setUsers(r.data)).catch(() => navigate('/admin/login'))
    api.get('/admin/groups').then(r => setGroups(r.data))
  }, [])

  const toggleUser = async (id) => {
    await api.patch(`/admin/users/${id}/toggle`)
    api.get('/admin/users').then(r => setUsers(r.data))
  }

  const filtered = users.filter(u =>
    u.consumer_type === (tab === 'individual' ? 'individual' : 'group') &&
    u.name.toLowerCase().includes(search.toLowerCase())
  )

  const thStyle = { padding:'10px 14px', textAlign:'left', color:'#8b949e', fontWeight:500, borderBottom:'1px solid #30363d', background:'#161b22' }
  const tdStyle = { padding:'12px 14px', borderBottom:'1px solid #21262d', color:'#e6edf3' }

  return (
    <div style={{ background:'#0d1117', minHeight:'100vh' }}>
      <nav style={{ background:'#010409', borderBottom:'1px solid #30363d', padding:'0 24px', height:56, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ fontSize:16, fontWeight:700 }}><span style={{ color:'#58a6ff' }}>Ticket</span><span style={{ color:'#e6edf3' }}>Track Pro</span></div>
        <div style={{ display:'flex', gap:20, alignItems:'center' }}>
          <Link to="/admin" style={{ color:'#8b949e', textDecoration:'none', fontSize:13 }}>Dashboard</Link>
          <span style={{ color:'#e6edf3', fontSize:13 }}>Users</span>
          <button onClick={() => { localStorage.clear(); navigate('/admin/login') }} style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'5px 14px', borderRadius:6, fontSize:12, cursor:'pointer' }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth:1100, margin:'0 auto', padding:24 }}>
        <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:20 }}>
          <div style={{ fontSize:20, fontWeight:600, color:'#e6edf3', flex:1 }}>User management</div>
          <span style={{ fontSize:13, color:'#8b949e' }}>Total: <b style={{ color:'#58a6ff' }}>{users.length}</b></span>
          <span style={{ fontSize:13, color:'#8b949e' }}>Colleges: <b style={{ color:'#8b5cf6' }}>{groups.length}</b></span>
        </div>

        <div style={{ display:'flex', borderBottom:'1px solid #30363d', marginBottom:16 }}>
          {['individual','group','colleges'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ background:'transparent', border:'none', padding:'10px 20px', cursor:'pointer', color: tab===t ? '#58a6ff':'#8b949e', fontSize:13, borderBottom: tab===t ? '2px solid #58a6ff':'2px solid transparent', marginBottom:-1, fontFamily:'inherit' }}>
              {t === 'individual' ? 'Individual' : t === 'group' ? 'Group students' : 'Colleges'}
            </button>
          ))}
        </div>

        <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ marginBottom:14, maxWidth:280, background:'#161b22', border:'1px solid #30363d', borderRadius:6, padding:'8px 12px', color:'#e6edf3', fontSize:13, outline:'none', width:'100%' }} />

        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, overflow:'hidden' }}>
          {tab !== 'colleges' ? (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead><tr>
                <th style={thStyle}>Name</th><th style={thStyle}>Email</th>
                <th style={thStyle}>Registered</th><th style={thStyle}>Viewed</th>
                <th style={thStyle}>Status</th><th style={thStyle}>Action</th>
              </tr></thead>
              <tbody>
                {filtered.length === 0
                  ? <tr><td colSpan={6} style={{ padding:32, textAlign:'center', color:'#8b949e' }}>No users found</td></tr>
                  : filtered.map(u => (
                  <tr key={u.id}>
                    <td style={tdStyle}>{u.name}</td>
                    <td style={{...tdStyle, color:'#8b949e'}}>{u.email}</td>
                    <td style={{...tdStyle, color:'#8b949e'}}>{u.created_at}</td>
                    <td style={{...tdStyle, color:'#58a6ff', fontWeight:600}}>{u.tickets_viewed}</td>
                    <td style={tdStyle}>
                      <span style={{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500, background: u.is_active ? '#064e3b':'#4a1414', color: u.is_active ? '#6ee7b7':'#fca5a5' }}>
                        {u.is_active ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <button onClick={() => toggleUser(u.id)} style={{ background:'transparent', border:`1px solid ${u.is_active ? '#f85149':'#2ea043'}`, color: u.is_active ? '#f85149':'#2ea043', padding:'4px 12px', borderRadius:6, fontSize:12, cursor:'pointer' }}>
                        {u.is_active ? 'Block' : 'Unblock'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead><tr>
                <th style={thStyle}>College</th><th style={thStyle}>Email</th>
                <th style={thStyle}>City</th><th style={thStyle}>Students</th><th style={thStyle}>Registered</th>
              </tr></thead>
              <tbody>
                {groups.length === 0
                  ? <tr><td colSpan={5} style={{ padding:32, textAlign:'center', color:'#8b949e' }}>No colleges registered</td></tr>
                  : groups.map(g => (
                  <tr key={g.id}>
                    <td style={{...tdStyle, fontWeight:500}}>{g.college_name}</td>
                    <td style={{...tdStyle, color:'#8b949e'}}>{g.email}</td>
                    <td style={{...tdStyle, color:'#8b949e'}}>{g.city}</td>
                    <td style={{...tdStyle, color:'#8b5cf6', fontWeight:600}}>{g.student_count}</td>
                    <td style={{...tdStyle, color:'#8b949e'}}>{g.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}