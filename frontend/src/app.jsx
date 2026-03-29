import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLogin       from './admin/AdminLogin'
import AdminDashboard   from './admin/AdminDashboard'
import CreateTicket     from './admin/CreateTicket'
import EditTicket       from './admin/EditTicket'
import UploadTickets    from './admin/UploadTickets'
import UserManagement   from './admin/UserManagement'
import ConsumerLogin    from './consumer/ConsumerLogin'
import ConsumerRegister from './consumer/ConsumerRegister'
import TicketList       from './consumer/TicketList'
import TicketDetail     from './consumer/TicketDetail'
import ProgressChart    from './consumer/ProgressChart'
import './index.css'

// ── Route guards ───────────────────────────────────────────
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken')
  if (!token) return <Navigate to="/admin/login" replace />
  return children
}

const ConsumerRoute = ({ children }) => {
  const token = localStorage.getItem('consumerToken')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* ── Consumer routes ── */}
        <Route path="/login"       element={<ConsumerLogin />} />
        <Route path="/register"    element={<ConsumerRegister />} />
        <Route path="/tickets"     element={<ConsumerRoute><TicketList /></ConsumerRoute>} />
        <Route path="/tickets/:id" element={<ConsumerRoute><TicketDetail /></ConsumerRoute>} />
        <Route path="/progress"    element={<ConsumerRoute><ProgressChart /></ConsumerRoute>} />

        {/* ── Admin routes ── */}
        <Route path="/admin/login"    element={<AdminLogin />} />
        <Route path="/admin"          element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/create"   element={<AdminRoute><CreateTicket /></AdminRoute>} />
        <Route path="/admin/edit/:id" element={<AdminRoute><EditTicket /></AdminRoute>} />
        <Route path="/admin/upload"   element={<AdminRoute><UploadTickets /></AdminRoute>} />
        <Route path="/admin/users"    element={<AdminRoute><UserManagement /></AdminRoute>} />

        {/* 404 fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}