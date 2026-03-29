import React from "react";
import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Navbar({ type = 'consumer' }) {
  const navigate = useNavigate()
  const location = useLocation()

  const isAdmin = type === 'admin'
  const user = isAdmin
    ? JSON.parse(localStorage.getItem('adminUser') || '{}')
    : JSON.parse(localStorage.getItem('consumerUser') || '{}')

  const logout = () => {
    localStorage.clear()
    navigate(isAdmin ? '/admin/login' : '/login')
  }

  const active = (path) => location.pathname === path

  return (
    <nav style={{
      background: '#010409',
      borderBottom: '1px solid #30363d',
      padding: '0 24px',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: '#58a6ff', letterSpacing: 0.5, fontFamily: 'Syne, sans-serif' }}>
          TicketTrack Pro
        </span>
        {isAdmin && (
          <div style={{ display: 'flex', gap: 4 }}>
            {[
              { label: 'Dashboard', path: '/admin' },
              { label: 'Create ticket', path: '/admin/create' },
              { label: 'Upload', path: '/admin/upload' },
              { label: 'Users', path: '/admin/users' },
            ].map(link => (
              <Link key={link.path} to={link.path} style={{
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: 13,
                textDecoration: 'none',
                color: active(link.path) ? '#e6edf3' : '#8b949e',
                background: active(link.path) ? '#1c2128' : 'transparent',
                transition: 'all 0.15s',
                fontFamily: 'Syne, sans-serif',
              }}>
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {isAdmin && (
          <span style={{
            fontSize: 12,
            padding: '3px 10px',
            borderRadius: 20,
            background: user.role === 'superadmin' ? '#1d3a6e' : '#161b22',
            color: user.role === 'superadmin' ? '#93c5fd' : '#8b949e',
            border: '1px solid #30363d',
          }}>
            {user.role === 'superadmin' ? 'Super Admin' : 'Admin'}: {user.username}
          </span>
        )}
        {!isAdmin && (
          <span style={{ fontSize: 13, color: '#8b949e' }}>
            {user.name} · <span style={{ color: user.consumer_type === 'group' ? '#8b5cf6' : '#58a6ff' }}>
              {user.consumer_type === 'group' ? 'Group' : 'Individual'}
            </span>
          </span>
        )}
        <button onClick={logout} style={{
          background: 'transparent',
          border: '1px solid #30363d',
          color: '#8b949e',
          padding: '6px 14px',
          borderRadius: 6,
          cursor: 'pointer',
          fontSize: 13,
          fontFamily: 'Syne, sans-serif',
          transition: 'all 0.15s',
        }}
          onMouseOver={e => e.target.style.color = '#f85149'}
          onMouseOut={e => e.target.style.color = '#8b949e'}
        >
          Logout
        </button>
      </div>
    </nav>
  )
}