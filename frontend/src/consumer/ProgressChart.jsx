import React from "react";
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'

const API = 'http://localhost:5000/api'

export default function ProgressChart() {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading]   = useState(true)
  const headers = { Authorization: `Bearer ${localStorage.getItem('consumerToken')}` }

  useEffect(() => {
    axios.get(`${API}/consumer/progress`, { headers })
      .then(res => setProgress(res.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div>
      <Navbar type="consumer" />
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh', color:'#8b949e' }}>
        Loading progress...
      </div>
    </div>
  )

  if (!progress) return null

  const total    = progress.total || 1
  const viewed   = progress.viewed || 0
  const pct      = Math.round((viewed / total) * 100)
  const notViewed = progress.not_viewed || 0

  // SVG donut chart helper
  const RADIUS   = 70
  const CIRCUM   = 2 * Math.PI * RADIUS
  const viewedArc = (viewed / total) * CIRCUM

  // Priority breakdown
  const byPriority = progress.by_priority || {}
  const highPct    = Math.round(((byPriority.High   || 0) / total) * 100)
  const medPct     = Math.round(((byPriority.Medium || 0) / total) * 100)
  const lowPct     = Math.round(((byPriority.Low    || 0) / total) * 100)

  return (
    <div>
      <Navbar type="consumer" />
      <div style={{ maxWidth:900, margin:'0 auto', padding:24 }}>

        {/* Breadcrumb */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, fontSize:13 }}>
          <Link to="/tickets" style={{ color:'#8b949e', textDecoration:'none' }}>← Back to tickets</Link>
          <span style={{ color:'#30363d' }}>/</span>
          <span style={{ color:'#e6edf3' }}>My progress</span>
        </div>

        <div style={{ fontSize:20, fontWeight:600, marginBottom:20 }}>My learning progress</div>

        {/* Top stat cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:28 }}>
          {[
            { label:'Total tickets', value: total,    color:'#58a6ff', bg:'#0d1f38' },
            { label:'Completed',     value: viewed,   color:'#3fb950', bg:'#0a2e1a' },
            { label:'Remaining',     value: notViewed, color:'#d29922', bg:'#2d1f00' },
          ].map(s => (
            <div key={s.label} style={{
              background: s.bg, border:`1px solid ${s.color}30`,
              borderRadius:10, padding:'20px 24px', textAlign:'center'
            }}>
              <div style={{ fontSize:36, fontWeight:700, color:s.color, fontFamily:'JetBrains Mono,monospace' }}>
                {s.value}
              </div>
              <div style={{ fontSize:12, color:'#8b949e', marginTop:6 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Main donut chart + breakdown */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:24 }}>

          {/* Donut chart */}
          <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:24, display:'flex', flexDirection:'column', alignItems:'center' }}>
            <div style={{ fontSize:13, color:'#8b949e', marginBottom:20 }}>Overall completion</div>
            <svg width="180" height="180" viewBox="0 0 180 180">
              {/* Background ring */}
              <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="#21262d" strokeWidth="18"/>
              {/* Viewed arc */}
              <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="#1d6ae5" strokeWidth="18"
                strokeDasharray={`${viewedArc} ${CIRCUM}`}
                strokeDashoffset={CIRCUM * 0.25}
                strokeLinecap="round"
                style={{ transition:'stroke-dasharray 1s ease' }}
              />
              {/* Not viewed arc */}
              <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="#30363d" strokeWidth="18"
                strokeDasharray={`${CIRCUM - viewedArc} ${CIRCUM}`}
                strokeDashoffset={CIRCUM * 0.25 - viewedArc}
                strokeLinecap="round"
              />
              {/* Center text */}
              <text x="90" y="84" textAnchor="middle" fill="#e6edf3" fontSize="28" fontWeight="700" fontFamily="JetBrains Mono,monospace">
                {pct}%
              </text>
              <text x="90" y="104" textAnchor="middle" fill="#8b949e" fontSize="11" fontFamily="Syne,sans-serif">
                completed
              </text>
            </svg>

            {/* Legend */}
            <div style={{ display:'flex', gap:20, marginTop:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12 }}>
                <div style={{ width:10, height:10, borderRadius:50, background:'#1d6ae5' }}/>
                <span style={{ color:'#8b949e' }}>Viewed ({viewed})</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12 }}>
                <div style={{ width:10, height:10, borderRadius:50, background:'#30363d' }}/>
                <span style={{ color:'#8b949e' }}>Remaining ({notViewed})</span>
              </div>
            </div>
          </div>

          {/* Priority breakdown */}
          <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:24 }}>
            <div style={{ fontSize:13, color:'#8b949e', marginBottom:20 }}>Tickets by priority</div>

            {[
              { label:'High priority',   count: byPriority.High   || 0, pct: highPct, color:'#f85149', bg:'#4a1414' },
              { label:'Medium priority', count: byPriority.Medium || 0, pct: medPct,  color:'#58a6ff', bg:'#1d3a6e' },
              { label:'Low priority',    count: byPriority.Low    || 0, pct: lowPct,  color:'#3fb950', bg:'#064e3b' },
            ].map(item => (
              <div key={item.label} style={{ marginBottom:20 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:12, color:'#e6edf3' }}>{item.label}</span>
                  <span style={{ fontSize:12, color:item.color, fontFamily:'JetBrains Mono,monospace' }}>
                    {item.count} tickets
                  </span>
                </div>
                <div style={{ background:'#21262d', borderRadius:20, height:8, overflow:'hidden' }}>
                  <div style={{
                    width:`${item.pct}%`, height:'100%',
                    background:item.color, borderRadius:20,
                    transition:'width 1s ease'
                  }}/>
                </div>
                <div style={{ fontSize:11, color:'#8b949e', marginTop:4 }}>{item.pct}% of total</div>
              </div>
            ))}
          </div>
        </div>

        {/* Progress bar full */}
        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:10, padding:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
            <span style={{ fontSize:13, color:'#e6edf3' }}>Total progress</span>
            <span style={{ fontSize:13, color:'#58a6ff', fontFamily:'JetBrains Mono,monospace' }}>
              {viewed} / {total} tickets viewed
            </span>
          </div>
          <div style={{ background:'#21262d', borderRadius:20, height:12, overflow:'hidden' }}>
            <div style={{
              width:`${pct}%`, height:'100%',
              background:'linear-gradient(90deg, #1d6ae5, #3fb950)',
              borderRadius:20, transition:'width 1s ease'
            }}/>
          </div>
          <div style={{ marginTop:10, fontSize:12, color:'#8b949e' }}>
            {pct < 30  ? 'Just getting started! Keep going 💪' :
             pct < 60  ? 'Good progress! You are halfway there 🔥' :
             pct < 90  ? 'Almost there! Great work 🚀' :
             pct === 100 ? 'All tickets completed! Excellent work 🎉' :
             'Final stretch — nearly done! ⭐'}
          </div>
        </div>

        <div style={{ marginTop:20, textAlign:'center' }}>
          <Link to="/tickets">
            <button style={{
              background:'#1d6ae5', border:'none', color:'#fff',
              padding:'10px 28px', borderRadius:6, fontSize:13,
              cursor:'pointer', fontFamily:'Syne,sans-serif', fontWeight:500
            }}>
              Continue learning →
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}