import React from "react";
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'

const API = 'http://localhost:5000/api'

export default function UploadTickets() {
  const [file, setFile]           = useState(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult]       = useState(null)
  const [error, setError]         = useState('')
  const [dragOver, setDragOver]   = useState(false)
  const navigate                  = useNavigate()
  const headers = { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (f) { setFile(f); setError(''); setResult(null) }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) { setFile(f); setError(''); setResult(null) }
  }

  const handleUpload = async () => {
    if (!file) { setError('Please select a file first'); return }
    setUploading(true)
    setError('')
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await axios.post(`${API}/admin/tickets/upload`, formData, {
        headers: { ...headers, 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
      setFile(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const downloadTemplate = () => {
    const csv = `category,priority,subject,description,guidance,lab_link
Server Issues,High,Server not responding,Main server is down since morning,1. Check server\n2. Restart service,https://lab.example.com/1
Login Problems,Medium,Login page error,Users getting 500 error,Clear browser cache,
Database Errors,Low,DB query slow,Queries taking 10+ seconds,Optimize with index,https://lab.example.com/db`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = 'tickettrack_template.csv'
    a.click()
  }

  return (
    <div>
      <Navbar type="admin" />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: 24 }}>

        {/* Breadcrumb */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:24, fontSize:13 }}>
          <Link to="/admin" style={{ color:'#8b949e', textDecoration:'none' }}>← Dashboard</Link>
          <span style={{ color:'#30363d' }}>/</span>
          <span style={{ color:'#e6edf3' }}>Upload tickets</span>
        </div>

        <div style={{ fontSize:20, fontWeight:600, marginBottom:6 }}>Bulk upload tickets</div>
        <div style={{ fontSize:13, color:'#8b949e', marginBottom:24 }}>
          Upload a CSV or Excel file to create multiple tickets at once. All tickets are saved as drafts — you must publish them from the dashboard.
        </div>

        {/* Template download */}
        <div style={{
          background:'#161b22', border:'1px solid #1d6ae5', borderRadius:8,
          padding:'14px 18px', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'space-between'
        }}>
          <div>
            <div style={{ fontSize:13, fontWeight:500, color:'#58a6ff', marginBottom:4 }}>Download CSV template</div>
            <div style={{ fontSize:12, color:'#8b949e' }}>Use this template to prepare your upload file</div>
          </div>
          <button onClick={downloadTemplate} style={{
            background:'transparent', border:'1px solid #1d6ae5', color:'#58a6ff',
            padding:'7px 16px', borderRadius:6, fontSize:12, cursor:'pointer', fontFamily:'Syne,sans-serif'
          }}>
            Download template
          </button>
        </div>

        {/* Required columns info */}
        <div style={{ background:'#1c2128', border:'1px solid #30363d', borderRadius:8, padding:16, marginBottom:20 }}>
          <div style={{ fontSize:12, color:'#8b949e', marginBottom:10 }}>Required columns in your file:</div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {[
              { name:'category', required:true },
              { name:'priority', required:true },
              { name:'subject', required:true },
              { name:'description', required:true },
              { name:'guidance', required:false },
              { name:'lab_link', required:false },
            ].map(col => (
              <span key={col.name} style={{
                padding:'3px 10px', borderRadius:20, fontSize:12,
                background: col.required ? '#1d3a6e' : '#21262d',
                color: col.required ? '#93c5fd' : '#8b949e',
              }}>
                {col.name} {col.required ? '*' : '(optional)'}
              </span>
            ))}
          </div>
          <div style={{ fontSize:11, color:'#8b949e', marginTop:10 }}>
            Valid categories: Server Issues · Login Problems · Database Errors · Network Issues · UI Bugs · Performance · Security · Other<br/>
            Valid priorities: High · Medium · Low
          </div>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-input').click()}
          style={{
            border: `2px dashed ${dragOver ? '#1d6ae5' : file ? '#2ea043' : '#30363d'}`,
            borderRadius: 10, padding: '40px 24px', textAlign:'center',
            cursor:'pointer', background: dragOver ? '#0d1f38' : '#161b22',
            transition:'all 0.2s', marginBottom:20
          }}
        >
          <input id="file-input" type="file" accept=".csv,.xlsx,.xls" style={{ display:'none' }} onChange={handleFileChange} />
          <div style={{ fontSize: 32, marginBottom:12 }}>📂</div>
          {file ? (
            <>
              <div style={{ fontSize:15, fontWeight:500, color:'#3fb950', marginBottom:6 }}>{file.name}</div>
              <div style={{ fontSize:12, color:'#8b949e' }}>{(file.size / 1024).toFixed(1)} KB · Click to change</div>
            </>
          ) : (
            <>
              <div style={{ fontSize:14, color:'#e6edf3', marginBottom:6 }}>Drop your CSV or Excel file here</div>
              <div style={{ fontSize:12, color:'#8b949e' }}>or click to browse · .csv, .xlsx, .xls · max 500 rows</div>
            </>
          )}
        </div>

        {/* Error */}
        {error && (
          <div style={{ background:'#4a1414', border:'1px solid #f85149', color:'#fca5a5', padding:'10px 14px', borderRadius:6, fontSize:13, marginBottom:16 }}>
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div style={{ background:'#064e3b', border:'1px solid #2ea043', borderRadius:8, padding:16, marginBottom:16 }}>
            <div style={{ fontSize:14, fontWeight:500, color:'#6ee7b7', marginBottom:10 }}>
              Upload complete — {result.tickets_created} tickets created as drafts
            </div>
            {result.errors && result.errors.length > 0 && (
              <div style={{ fontSize:12, color:'#fde68a', marginBottom:8 }}>
                {result.errors.length} rows had errors and were skipped
              </div>
            )}
            <div style={{ display:'flex', gap:10, marginTop:12 }}>
              <button onClick={() => navigate('/admin')} style={{
                background:'#2ea043', border:'none', color:'#fff',
                padding:'8px 18px', borderRadius:6, fontSize:13, cursor:'pointer', fontFamily:'Syne,sans-serif'
              }}>
                Go to dashboard to publish
              </button>
              <button onClick={() => setResult(null)} style={{
                background:'transparent', border:'1px solid #30363d', color:'#8b949e',
                padding:'8px 18px', borderRadius:6, fontSize:13, cursor:'pointer', fontFamily:'Syne,sans-serif'
              }}>
                Upload another file
              </button>
            </div>
          </div>
        )}

        {/* Upload button */}
        {!result && (
          <div style={{ display:'flex', gap:10 }}>
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{
                background: (!file || uploading) ? '#1a2535' : '#1d6ae5',
                color: (!file || uploading) ? '#8b949e' : '#fff',
                border:'none', padding:'10px 24px', borderRadius:6,
                fontSize:13, cursor: (!file || uploading) ? 'not-allowed' : 'pointer',
                fontFamily:'Syne,sans-serif', fontWeight:500, transition:'background 0.2s'
              }}
            >
              {uploading ? 'Uploading...' : 'Upload and create tickets'}
            </button>
            <Link to="/admin">
              <button style={{
                background:'transparent', border:'1px solid #30363d', color:'#8b949e',
                padding:'9px 18px', borderRadius:6, fontSize:13, cursor:'pointer', fontFamily:'Syne,sans-serif'
              }}>
                Cancel
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}