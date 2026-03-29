import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

export default function ConsumerLogin() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await axios.post('/api/consumer/login', {
        email: email.trim(),
        password: password.trim()
      })
      localStorage.setItem('consumerToken', res.data.token)
      localStorage.setItem('consumerUser',  JSON.stringify(res.data.consumer))
      navigate('/tickets', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const inp = { width:'100%', background:'#0d1117', border:'1px solid #30363d', borderRadius:6, padding:'10px 12px', color:'#e6edf3', fontSize:14, outline:'none', boxSizing:'border-box' }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0d1117' }}>
      <div style={{ width:400 }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ fontSize:28, fontWeight:700 }}>
            <span style={{ color:'#58a6ff' }}>Ticket</span>
            <span style={{ color:'#e6edf3' }}>Track</span>
          </div>
          <div style={{ color:'#8b949e', fontSize:13, marginTop:6 }}>Student / Job Seeker Portal</div>
        </div>

        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:28 }}>
          <h2 style={{ fontSize:16, fontWeight:600, marginBottom:20, color:'#e6edf3' }}>Sign in</h2>

          {error && (
            <div style={{ background:'#4a1414', border:'1px solid #f85149', color:'#fca5a5', padding:'12px 14px', borderRadius:6, fontSize:13, marginBottom:16 }}>
              ⚠ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:12, color:'#8b949e', display:'block', marginBottom:6 }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required autoFocus style={inp} />
            </div>
            <div style={{ marginBottom:20 }}>
              <label style={{ fontSize:12, color:'#8b949e', display:'block', marginBottom:6 }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required style={inp} />
            </div>
            <button type="submit" disabled={loading} style={{ width:'100%', background: loading ? '#1a2535':'#1d6ae5', color: loading ? '#8b949e':'#fff', border:'none', borderRadius:6, padding:11, fontSize:14, fontWeight:500, cursor: loading ? 'not-allowed':'pointer' }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div style={{ marginTop:16, textAlign:'center', fontSize:13, color:'#8b949e' }}>
            No account? <Link to="/register" style={{ color:'#58a6ff', textDecoration:'none' }}>Register here</Link>
          </div>
        </div>

        <div style={{ textAlign:'center', marginTop:16 }}>
          <Link to="/admin/login" style={{ fontSize:12, color:'#8b949e', textDecoration:'none' }}>Admin login →</Link>
        </div>
      </div>
    </div>
  )
}

