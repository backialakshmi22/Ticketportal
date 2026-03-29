import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../api'

const CATEGORIES = ['Server Issues','Login Problems','Database Errors','Network Issues','UI Bugs','Performance','Security','Other']

export default function EditTicket() {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const [form,    setForm]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    api.get(`/admin/tickets/${id}`)
      .then(res => setForm({
        category:    res.data.category    || '',
        priority:    res.data.priority    || 'Medium',
        subject:     res.data.subject     || '',
        description: res.data.description || '',
        guidance:    res.data.guidance    || '',
        lab_link:    res.data.lab_link    || '',
      }))
      .catch(() => navigate('/admin'))
      .finally(() => setLoading(false))
  }, [id])

  const set = (key) => (e) => setForm({...form, [key]: e.target.value})

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.put(`/admin/tickets/${id}`, form)
      setSuccess('Ticket updated!')
      setTimeout(() => navigate('/admin'), 1200)
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = { width:'100%', background:'#0d1117', border:'1px solid #30363d', borderRadius:6, padding:'10px 12px', color:'#e6edf3', fontSize:13, outline:'none', boxSizing:'border-box' }
  const labelStyle = { fontSize:12, color:'#8b949e', display:'block', marginBottom:6, letterSpacing:0.3 }

  if (loading) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0d1117', color:'#8b949e' }}>Loading...</div>
  if (!form)   return null

  return (
    <div style={{ background:'#0d1117', minHeight:'100vh' }}>
      <nav style={{ background:'#010409', borderBottom:'1px solid #30363d', padding:'0 24px', height:56, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ fontSize:16, fontWeight:700 }}><span style={{ color:'#58a6ff' }}>Ticket</span><span style={{ color:'#e6edf3' }}>Track Pro</span></div>
        <Link to="/admin" style={{ color:'#8b949e', textDecoration:'none', fontSize:13 }}>← Dashboard</Link>
      </nav>

      <div style={{ maxWidth:700, margin:'0 auto', padding:28 }}>
        <div style={{ fontSize:20, fontWeight:600, color:'#e6edf3', marginBottom:24 }}>Edit ticket #{id}</div>

        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:28 }}>
          {success && <div style={{ background:'#064e3b', border:'1px solid #2ea043', color:'#6ee7b7', padding:'12px 14px', borderRadius:6, marginBottom:16, fontSize:13 }}>✓ {success}</div>}
          {error   && <div style={{ background:'#4a1414', border:'1px solid #f85149', color:'#fca5a5', padding:'12px 14px', borderRadius:6, marginBottom:16, fontSize:13 }}>⚠ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
              <div>
                <label style={labelStyle}>TASK CATEGORY *</label>
                <select value={form.category} onChange={set('category')} required style={inputStyle}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>PRIORITY</label>
                <select value={form.priority} onChange={set('priority')} style={inputStyle}>
                  <option value="High">🔴 High</option>
                  <option value="Medium">🟡 Medium</option>
                  <option value="Low">🟢 Low</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={labelStyle}>SUBJECT *</label>
              <input value={form.subject} onChange={set('subject')} required style={inputStyle} />
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={labelStyle}>DESCRIPTION *</label>
              <textarea rows={4} value={form.description} onChange={set('description')} required style={{...inputStyle, resize:'vertical'}} />
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={labelStyle}>GUIDANCE TO SOLVE</label>
              <textarea rows={3} value={form.guidance} onChange={set('guidance')} style={{...inputStyle, resize:'vertical'}} />
            </div>
            <div style={{ marginBottom:24 }}>
              <label style={labelStyle}>LAB LINK</label>
              <input type="url" value={form.lab_link} onChange={set('lab_link')} placeholder="https://" style={inputStyle} />
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="submit" disabled={saving} style={{ background: saving ? '#1a2535':'#1d6ae5', color: saving ? '#8b949e':'#fff', border:'none', padding:'10px 24px', borderRadius:6, fontSize:13, fontWeight:500, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
              <Link to="/admin">
                <button type="button" style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'9px 20px', borderRadius:6, fontSize:13, cursor:'pointer' }}>Cancel</button>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}     