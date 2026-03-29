import React from "react";
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

const CATEGORIES = ['Server Issues','Login Problems','Database Errors','Network Issues','UI Bugs','Performance','Security','Other']

export default function CreateTicket() {
  const [form, setForm] = useState({ category:'', priority:'Medium', subject:'', description:'', guidance:'', lab_link:'' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` }

  const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)
  setError('')
  try {
    const token = localStorage.getItem('adminToken')
    const res = await fetch('/api/admin/tickets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(form)
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.message || 'Failed')
      return
    }
    setSuccess('Ticket created! Redirecting...')
    setTimeout(() => navigate('/admin'), 1500)
  } catch (err) {
    setError('Network error')
  } finally {
    setLoading(false)
  }
}

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-brand">TicketTrack Pro</div>
        <div className="navbar-links">
          <Link to="/admin" className="navbar-link">← Back to dashboard</Link>
        </div>
      </nav>

      <div className="page" style={{ maxWidth: 700 }}>
        <div className="page-title">Create new ticket</div>

        <div className="card">
          {success && <div style={{background:'#064e3b',border:'1px solid #2ea043',color:'#6ee7b7',padding:'10px 14px',borderRadius:6,marginBottom:16,fontSize:13}}>{success}</div>}
          {error && <div style={{background:'#4a1414',border:'1px solid #f85149',color:'#fca5a5',padding:'10px 14px',borderRadius:6,marginBottom:16,fontSize:13}}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Task category *</label>
                <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority *</label>
                <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Subject / Title *</label>
              <input placeholder="eg. Server not opening" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} required />
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea rows={4} placeholder="Describe the problem in detail..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required style={{resize:'vertical'}} />
            </div>

            <div className="form-group">
              <label className="form-label">Guidance to solve</label>
              <textarea rows={3} placeholder="Step-by-step guidance..." value={form.guidance} onChange={e=>setForm({...form,guidance:e.target.value})} style={{resize:'vertical'}} />
            </div>

            <div className="form-group">
              <label className="form-label">Lab link (URL)</label>
              <input type="url" placeholder="https://lab.example.com/..." value={form.lab_link} onChange={e=>setForm({...form,lab_link:e.target.value})} />
            </div>

            <div style={{display:'flex',gap:10,marginTop:8}}>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create ticket (save as draft)'}
              </button>
              <Link to="/admin"><button type="button" className="btn-secondary">Cancel</button></Link>
            </div>
          </form>

          <div style={{ marginTop:16, padding:12, background:'#161b22', borderRadius:6, fontSize:12, color:'#8b949e' }}>
            Ticket No and Date will be auto-generated randomly. Ticket will be saved as DRAFT — you must click Publish on the dashboard to make it visible to consumers.
          </div>
        </div>
      </div>
    </div>
  )
}