import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

export default function ConsumerRegister() {
  const [form,    setForm]    = useState({ name:'', email:'', password:'', consumer_type:'individual' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const set = k => e => setForm({...form, [k]: e.target.value})
  const inp = { width:'100%', background:'#0d1117', border:'1px solid #30363d', borderRadius:6, padding:'10px 12px', color:'#e6edf3', fontSize:14, outline:'none', boxSizing:'border-box' }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await axios.post('/api/consumer/register', form)
      alert('Account created! Please login.')
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0d1117' }}>
      <div style={{ width:420 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:26, fontWeight:700 }}><span style={{ color:'#58a6ff' }}>Ticket</span><span style={{ color:'#e6edf3' }}>Track</span></div>
          <div style={{ color:'#8b949e', fontSize:13, marginTop:6 }}>Create your account</div>
        </div>
        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:28 }}>
          {error && <div style={{ background:'#4a1414', border:'1px solid #f85149', color:'#fca5a5', padding:'12px 14px', borderRadius:6, fontSize:13, marginBottom:16 }}>⚠ {error}</div>}
          <form onSubmit={handleSubmit}>
            {[['text','Full name','name'],['email','Email address','email'],['password','Password (min 6 chars)','password']].map(([type,ph,key]) => (
              <div key={key} style={{ marginBottom:14 }}>
                <label style={{ fontSize:12, color:'#8b949e', display:'block', marginBottom:6 }}>{ph}</label>
                <input type={type} placeholder={ph} value={form[key]} onChange={set(key)} required style={inp} />
              </div>
            ))}
            <div style={{ marginBottom:20 }}>
              <label style={{ fontSize:12, color:'#8b949e', display:'block', marginBottom:6 }}>Account type</label>
              <select value={form.consumer_type} onChange={set('consumer_type')} style={inp}>
                <option value="individual">Individual (student / job seeker)</option>
                <option value="group">Group (college student)</option>
              </select>
            </div>
            <button type="submit" disabled={loading} style={{ width:'100%', background: loading ? '#1a2535':'#1d6ae5', color: loading ? '#8b949e':'#fff', border:'none', borderRadius:6, padding:11, fontSize:14, fontWeight:500, cursor: loading ? 'not-allowed':'pointer' }}>
              {loading ? 'Creating...' : 'Create account'}
            </button>
          </form>
          <div style={{ marginTop:14, textAlign:'center', fontSize:13, color:'#8b949e' }}>
            Already have account? <Link to="/login" style={{ color:'#58a6ff', textDecoration:'none' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
