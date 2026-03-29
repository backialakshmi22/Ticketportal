import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

const CATEGORIES = ['Server Issues','Login Problems','Database Errors','Network Issues','UI Bugs','Performance','Security','Other']

export default function TicketList() {
  const [tickets,    setTickets]    = useState([])
  const [progress,   setProgress]   = useState(null)
  const [filter,     setFilter]     = useState({ search:'', category:'', priority:'' })
  const [chatOpen,   setChatOpen]   = useState(false)
  const [messages,   setMessages]   = useState([])
  const [chatInput,  setChatInput]  = useState('')
  const chatRef  = useRef(null)
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('consumerUser') || '{}')

  useEffect(() => { fetchTickets(); fetchProgress() }, [filter])
  useEffect(() => { if (chatOpen) fetchChat() }, [chatOpen])
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight }, [messages])

  const fetchTickets = async () => {
    const params = {}
    if (filter.search)   params.search   = filter.search
    if (filter.category) params.category = filter.category
    if (filter.priority) params.priority = filter.priority
    const res = await api.get('/tickets', { params })
    setTickets(res.data)
  }

  const fetchProgress = async () => {
    try {
      const res = await api.get('/consumer/progress')
      setProgress(res.data)
    } catch {}
  }

  const fetchChat = async () => {
    try {
      const res = await api.get('/chat/history')
      setMessages(res.data)
    } catch {}
  }

  const sendChat = async () => {
    if (!chatInput.trim()) return
    try {
      const res = await api.post('/chat/send', { message: chatInput })
      setMessages(prev => [...prev, res.data.sent, res.data.reply])
      setChatInput('')
    } catch {}
  }

  const pct = progress ? Math.round((progress.viewed / (progress.total || 1)) * 100) : 0
  const CIRCUM = 2 * Math.PI * 28

  return (
    <div style={{ background:'#0d1117', minHeight:'100vh', userSelect:'none' }}>
      {/* Navbar */}
      <nav style={{ background:'#010409', borderBottom:'1px solid #30363d', padding:'0 24px', height:56, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ fontSize:16, fontWeight:700 }}><span style={{ color:'#58a6ff' }}>Ticket</span><span style={{ color:'#e6edf3' }}>Track</span></div>
        <div style={{ display:'flex', gap:16, alignItems:'center' }}>
          <Link to="/progress" style={{ color:'#8b949e', textDecoration:'none', fontSize:13 }}>My Progress</Link>
          <span style={{ fontSize:13, color:'#8b949e' }}>Hi, <span style={{ color:'#58a6ff' }}>{user.name}</span></span>
          <button onClick={() => { localStorage.clear(); navigate('/login') }} style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'5px 14px', borderRadius:6, fontSize:12, cursor:'pointer' }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth:1200, margin:'0 auto', padding:24 }}>
        {/* Progress mini */}
        {progress && (
          <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
            {[
              { label:'Total tickets', value:progress.total,     color:'#58a6ff' },
              { label:'Viewed',        value:progress.viewed,    color:'#3fb950' },
              { label:'Remaining',     value:progress.not_viewed,color:'#d29922' },
            ].map(s => (
              <div key={s.label} style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:'14px 20px', textAlign:'center', minWidth:120 }}>
                <div style={{ fontSize:24, fontWeight:700, color:s.color }}>{s.value}</div>
                <div style={{ fontSize:11, color:'#8b949e', marginTop:4 }}>{s.label}</div>
              </div>
            ))}
            <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:'14px 20px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minWidth:100 }}>
              <svg width="70" height="70" viewBox="0 0 70 70">
                <circle cx="35" cy="35" r="28" fill="none" stroke="#21262d" strokeWidth="10"/>
                <circle cx="35" cy="35" r="28" fill="none" stroke="#3fb950" strokeWidth="10"
                  strokeDasharray={`${pct * CIRCUM / 100} ${CIRCUM}`} strokeDashoffset={CIRCUM * 0.25}
                  strokeLinecap="round" style={{ transition:'stroke-dasharray 0.6s ease' }}/>
                <text x="35" y="39" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="600">{pct}%</text>
              </svg>
              <div style={{ fontSize:11, color:'#8b949e', marginTop:4 }}>Progress</div>
            </div>
          </div>
        )}

        <div style={{ fontSize:18, fontWeight:600, color:'#e6edf3', marginBottom:14 }}>All Tickets</div>

        {/* Filters */}
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:14 }}>
          <input placeholder="Search tickets..." value={filter.search} onChange={e => setFilter({...filter, search:e.target.value})}
            style={{ flex:1, minWidth:200, background:'#161b22', border:'1px solid #30363d', borderRadius:6, padding:'8px 12px', color:'#e6edf3', fontSize:13, outline:'none' }} />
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
        </div>

        {/* Table */}
        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ background:'#161b22' }}>
                {['Ticket No','Date','Category','Subject','Priority','Views'].map(h => (
                  <th key={h} style={{ padding:'10px 14px', textAlign:'left', color:'#8b949e', fontWeight:500, borderBottom:'1px solid #30363d' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tickets.length === 0
                ? <tr><td colSpan={6} style={{ padding:32, textAlign:'center', color:'#8b949e' }}>No tickets found</td></tr>
                : tickets.map(t => (
                <tr key={t.id} style={{ borderBottom:'1px solid #21262d', cursor:'pointer' }}
                  onClick={() => navigate(`/tickets/${t.id}`)}>
                  <td style={{ padding:'12px 14px', color:'#58a6ff', fontFamily:'monospace' }}>{t.ticket_no}</td>
                  <td style={{ padding:'12px 14px', color:'#8b949e' }}>{t.date}</td>
                  <td style={{ padding:'12px 14px', color:'#8b949e', fontSize:12 }}>{t.category}</td>
                  <td style={{ padding:'12px 14px', color:'#e6edf3', maxWidth:260 }}>{t.subject}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500, background: t.priority==='High' ? '#4a1414' : t.priority==='Medium' ? '#1e3a5f':'#064e3b', color: t.priority==='High' ? '#fca5a5' : t.priority==='Medium' ? '#93c5fd':'#6ee7b7' }}>
                      {t.priority}
                    </span>
                  </td>
                  <td style={{ padding:'12px 14px', color:'#8b949e', fontSize:12 }}>{t.view_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chatbot */}
      <div style={{ position:'fixed', bottom:24, right:24, zIndex:999 }}>
        {chatOpen && (
          <div style={{ position:'absolute', bottom:64, right:0, width:320, background:'#1c2128', border:'1px solid #30363d', borderRadius:12, overflow:'hidden' }}>
            <div style={{ background:'#1d6ae5', padding:'12px 16px', fontSize:13, fontWeight:500, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              Support Chat
              <button onClick={() => setChatOpen(false)} style={{ background:'none', border:'none', color:'#fff', cursor:'pointer', fontSize:18, lineHeight:1 }}>×</button>
            </div>
            <div ref={chatRef} style={{ height:260, overflowY:'auto', padding:12, display:'flex', flexDirection:'column', gap:8 }}>
              {messages.length === 0 && <div style={{ background:'#161b22', padding:'8px 12px', borderRadius:8, fontSize:12, color:'#e6edf3', alignSelf:'flex-start' }}>Hi! How can I help you today?</div>}
              {messages.map((m,i) => (
                <div key={i} style={{ padding:'8px 12px', borderRadius:8, fontSize:12, maxWidth:'85%', background: m.sender==='consumer' ? '#1d6ae5':'#161b22', alignSelf: m.sender==='consumer' ? 'flex-end':'flex-start', color:'#e6edf3' }}>
                  {m.message}
                </div>
              ))}
            </div>
            <div style={{ display:'flex', gap:8, padding:10, borderTop:'1px solid #30363d' }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key==='Enter' && sendChat()} placeholder="Type query..."
                style={{ flex:1, background:'#0d1117', border:'1px solid #30363d', borderRadius:20, padding:'7px 12px', color:'#e6edf3', fontSize:12, outline:'none' }} />
              <button onClick={sendChat} style={{ background:'#1d6ae5', border:'none', color:'#fff', borderRadius:'50%', width:32, height:32, cursor:'pointer', fontSize:16, flexShrink:0 }}>→</button>
            </div>
          </div>
        )}
        <button onClick={() => setChatOpen(!chatOpen)} style={{ width:52, height:52, borderRadius:'50%', background:'#1d6ae5', border:'none', cursor:'pointer', fontSize:22, boxShadow:'0 4px 14px rgba(29,106,229,0.4)', transition:'transform 0.2s' }}>💬</button>
      </div>
    </div>
  )
}