/**
 * Authentication Context
 * Provides authentication state and methods throughout the app
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { message } from 'antd'
import type { User, LoginRequest, RegisterRequest } from '@shared/types'
import { authApi } from '../services/authApi'
import apiClient from '@shared/services/apiClient'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = apiClient.getAuthToken()
      if (token) {
        try {
          const currentUser = await authApi.getCurrentUser()
          setUser(currentUser)
        } catch (error) {
          // Token is invalid, clear it
          apiClient.removeAuthToken()
          setUser(null)
        }
      }
      setIsLoading(false)
    }

    checkAuth()
  }, [])

  const login = useCallback(async (data: LoginRequest) => {
    try {
      setIsLoading(true)
      const response = await authApi.login(data)
      
      // ✅ IMPROVED: Store token with expiry and refresh token (handled in authApi)
      // authApi already calls setAuthToken with all parameters
      
      // Normalize user data (add computed properties for compatibility)
      const normalizedUser = {
        ...response.user,
        firstName: response.user.first_name,
        lastName: response.user.last_name,
      }
      
      // Set user
      setUser(normalizedUser)
      
      message.success('Login successful!')
    } catch (error: any) {
      message.error(error.message || 'Login failed. Please check your credentials.')
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(async (data: RegisterRequest) => {
    try {
      setIsLoading(true)
      const response = await authApi.register(data)
      
      // ✅ IMPROVED: Store token with expiry and refresh token (handled in authApi)
      // authApi already calls setAuthToken with all parameters
      
      // Normalize user data (add computed properties for compatibility)
      const normalizedUser = {
        ...response.user,
        firstName: response.user.first_name,
        lastName: response.user.last_name,
      }
      
      // Set user
      setUser(normalizedUser)
      
      message.success('Registration successful!')
    } catch (error: any) {
      message.error(error.message || 'Registration failed. Please try again.')
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    authApi.logout()
    setUser(null)
    message.info('Logged out successfully')
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await authApi.getCurrentUser()
      // Normalize user data
      const normalizedUser = {
        ...currentUser,
        firstName: currentUser.first_name,
        lastName: currentUser.last_name,
      }
      setUser(normalizedUser)
    } catch (error) {
      // If refresh fails, user is not authenticated
      setUser(null)
      apiClient.removeAuthToken()
    }
  }, [])

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

