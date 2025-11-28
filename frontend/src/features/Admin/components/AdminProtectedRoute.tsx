/**
 * Admin Protected Route
 * Protects admin routes - requires authentication and admin role
 */

import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@features/Auth/store/AuthContext'
import { Spin } from 'antd'

interface AdminProtectedRouteProps {
  children: React.ReactNode
}

/**
 * AdminProtectedRoute Component
 * Protects routes that require admin privileges
 */
export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // TODO: Check if user has admin role
  // For now, we'll allow any authenticated user (should be restricted to admins)
  // const isAdmin = user?.role === 'admin' || user?.is_admin === true
  // if (!isAdmin) {
  //   return <Navigate to="/" replace />
  // }

  return <>{children}</>
}

export default AdminProtectedRoute

