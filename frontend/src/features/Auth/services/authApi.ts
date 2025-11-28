/**
 * Authentication API Service
 * Handles all API calls related to authentication
 */

import apiClient from '@shared/services/apiClient'
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '@shared/types'

/**
 * Register a new user
 */
export async function register(data: RegisterRequest): Promise<AuthResponse> {
  try {
    const response = await apiClient.post<{
      user: User
      token: {
        access_token: string
        token_type: string
        expires_in?: number
        refresh_token?: string
      }
      message: string
    }>('/api/auth/register', {
      email: data.email,
      password: data.password,
      first_name: data.firstName,
      last_name: data.lastName,
    })

    // ✅ IMPROVED: Store token with expiry and refresh token
    if (response.token.access_token) {
      apiClient.setAuthToken(
        response.token.access_token,
        response.token.expires_in,
        response.token.refresh_token
      )
    }

    // Transform response to match AuthResponse interface
    return {
      token: response.token.access_token,
      user: response.user,
    }
  } catch (error: any) {
    console.error('Error registering user:', error)
    throw error
  }
}

/**
 * Login user
 */
export async function login(data: LoginRequest): Promise<AuthResponse> {
  try {
    const response = await apiClient.post<{
      user: User
      token: {
        access_token: string
        token_type: string
        expires_in?: number
        refresh_token?: string
      }
    }>('/api/auth/login', {
      email: data.email,
      password: data.password,
    })

    // ✅ IMPROVED: Store token with expiry and refresh token
    if (response.token.access_token) {
      apiClient.setAuthToken(
        response.token.access_token,
        response.token.expires_in,
        response.token.refresh_token
      )
    }

    // Transform response to match AuthResponse interface
    return {
      token: response.token.access_token,
      user: response.user,
    }
  } catch (error: any) {
    console.error('Error logging in:', error)
    throw error
  }
}

/**
 * Get current user
 */
export async function getCurrentUser(): Promise<User> {
  try {
    const response = await apiClient.get<User>('/api/auth/me')
    return response
  } catch (error: any) {
    console.error('Error getting current user:', error)
    throw error
  }
}

/**
 * Logout user (client-side only)
 */
export function logout(): void {
  apiClient.removeAuthToken()
}

// Export all API functions
export const authApi = {
  register,
  login,
  getCurrentUser,
  logout,
}

export default authApi

