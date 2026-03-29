import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api'

export default function TicketDetail() {
  const [ticket, setTicket] = useState(null)
  const { id }   = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/tickets/${id}`)
      .then(res => setTicket(res.data))
      .catch(() => navigate('/tickets'))
    document.addEventListener('contextmenu', e => e.preventDefault())
    return () => document.removeEventListener('contextmenu', e => e.preventDefault())
  }, [id])

  if (!ticket) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0d1117', color:'#8b949e' }}>Loading...</div>

  const pColor = ticket.priority === 'High' ? { bg:'#4a1414', color:'#fca5a5' } : ticket.priority === 'Medium' ? { bg:'#1e3a5f', color:'#93c5fd' } : { bg:'#064e3b', color:'#6ee7b7' }

  return (
    <div style={{ background:'#0d1117', minHeight:'100vh', userSelect:'none' }} onCopy={e => e.preventDefault()}>
      <nav style={{ background:'#010409', borderBottom:'1px solid #30363d', padding:'0 24px', height:56, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ fontSize:16, fontWeight:700 }}><span style={{ color:'#58a6ff' }}>Ticket</span><span style={{ color:'#e6edf3' }}>Track</span></div>
        <button onClick={() => navigate('/tickets')} style={{ background:'transparent', border:'1px solid #30363d', color:'#8b949e', padding:'6px 16px', borderRadius:6, fontSize:13, cursor:'pointer' }}>← Back</button>
      </nav>

      <div style={{ maxWidth:820, margin:'0 auto', padding:28 }}>
        {/* Header */}
        <div style={{ marginBottom:24 }}>
          <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap', marginBottom:10 }}>
            <span style={{ fontFamily:'monospace', color:'#58a6ff', fontSize:13 }}>{ticket.ticket_no}</span>
            <span style={{ ...pColor, padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500 }}>{ticket.priority}</span>
            <span style={{ background:'#21262d', color:'#8b949e', padding:'3px 10px', borderRadius:20, fontSize:11 }}>{ticket.category}</span>
          </div>
          <h1 style={{ fontSize:22, fontWeight:600, color:'#e6edf3', marginBottom:8 }}>{ticket.subject}</h1>
          <div style={{ fontSize:12, color:'#8b949e' }}>Date: {ticket.date} · {ticket.view_count} views</div>
        </div>

        {/* Description */}
        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:20, marginBottom:16 }}>
          <div style={{ fontSize:11, color:'#8b949e', marginBottom:10, letterSpacing:0.5, textTransform:'uppercase' }}>Description</div>
          <div style={{ fontSize:14, lineHeight:1.8, color:'#e6edf3' }}>{ticket.description}</div>
        </div>

        {/* Guidance */}
        {ticket.guidance && (
          <div style={{ background:'#1c2128', border:'1px solid #30363d', borderLeft:'3px solid #1d6ae5', borderRadius:'0 10px 10px 0', padding:20, marginBottom:16 }}>
            <div style={{ fontSize:11, color:'#58a6ff', marginBottom:10, letterSpacing:0.5, textTransform:'uppercase' }}>Guidance to solve</div>
            <div style={{ fontSize:14, lineHeight:1.8, color:'#e6edf3', whiteSpace:'pre-wrap' }}>{ticket.guidance}</div>
          </div>
        )}

        {/* Lab link */}
        {ticket.lab_link && (
          <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:20, display:'flex', alignItems:'center', justifyContent:'space-between', gap:16 }}>
            <div>
              <div style={{ fontSize:11, color:'#8b949e', marginBottom:4, textTransform:'uppercase' }}>Lab link</div>
              <div style={{ fontSize:13, color:'#58a6ff' }}>{ticket.lab_link}</div>
            </div>
            <a href={ticket.lab_link} target="_blank" rel="noopener noreferrer">
              <button style={{ background:'#1d6ae5', border:'none', color:'#fff', padding:'9px 20px', borderRadius:6, fontSize:13, cursor:'pointer', fontWeight:500 }}>Open lab →</button>
            </a>
          </div>
        )}

        <div style={{ marginTop:16, padding:10, background:'#161b22', borderRadius:6, fontSize:11, color:'#8b949e', textAlign:'center' }}>
          This content is read-only. Copying and downloading is not permitted.
        </div>
      </div>
    </div>
  )
}