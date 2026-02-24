import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/Layout/AdminLayout'
import Dashboard from './pages/Dashboard'
import Status from './pages/Status'
import Tags from './pages/Tags'
import Settings from './pages/Settings'
import Network from './pages/Network'
import Notifications from './pages/Notifications'
import Diagnostics from './pages/Diagnostics'
import Config from './pages/Config'
import Login from './pages/Login'
import Register from './pages/Register'
import UsersIndex from './pages/Users/Index'
import UserCreate from './pages/Users/Create'
import UserEdit from './pages/Users/Edit'
import RolesIndex from './pages/Roles/Index'
import RoleCreate from './pages/Roles/Create'
import RoleEdit from './pages/Roles/Edit'
import './App.css'

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/status"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Status />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/tags"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Tags />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Settings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/network"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Network />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Notifications />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/diagnostics"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Diagnostics />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/config"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Config />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <UsersIndex />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/create"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <UserCreate />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/:id/edit"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <UserEdit />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/roles"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <RolesIndex />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/roles/create"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <RoleCreate />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/roles/:id/edit"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <RoleEdit />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App

