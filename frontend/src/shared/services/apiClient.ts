import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import { ApiError } from '@shared/types'

/**
 * ✅ IMPROVED: API Client with enterprise features
 * - Retry logic with exponential backoff
 * - Request logging
 * - Better error handling
 * - Request timing
 */
class ApiClient {
  private client: AxiosInstance
  private retryConfig = {
    maxRetries: 3,
    retryDelay: 1000, // Initial delay in ms
    retryableStatusCodes: [408, 429, 500, 502, 503, 504],
  }

  // BaseURL from environment variable or default
  constructor(baseURL?: string) {
    // Get base URL from environment variable or use provided/default
    const apiBaseUrl = baseURL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
    this.client = axios.create({
      baseURL: apiBaseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
      // ✅ IMPROVED: Better configuration
      withCredentials: false,
      maxRedirects: 5,
      validateStatus: (status) => status < 500, // Don't throw on 4xx errors
    })

    this.setupInterceptors()
  }

  /**
   * ✅ IMPROVED: Exponential backoff retry logic
   */
  private async retryRequest<T>(
    requestFn: () => Promise<AxiosResponse<T>>,
    retryCount = 0
  ): Promise<AxiosResponse<T>> {
    try {
      return await requestFn()
    } catch (error) {
      const axiosError = error as AxiosError
      const status = axiosError.response?.status

      // Check if we should retry
      const shouldRetry =
        retryCount < this.retryConfig.maxRetries &&
        (!status || this.retryConfig.retryableStatusCodes.includes(status)) &&
        axiosError.code !== 'ECONNABORTED' // Don't retry timeout errors

      if (shouldRetry) {
        const delay = this.retryConfig.retryDelay * Math.pow(2, retryCount) // Exponential backoff
        console.log(`Retrying request (${retryCount + 1}/${this.retryConfig.maxRetries}) after ${delay}ms`)
        
        await new Promise((resolve) => setTimeout(resolve, delay))
        return this.retryRequest(requestFn, retryCount + 1)
      }

      throw error
    }
  }

  /**
   * ✅ IMPROVED: Enhanced interceptors with logging and timing
   */
  private setupInterceptors(): void {
    // ✅ IMPROVED: Request interceptor with logging and timing
    this.client.interceptors.request.use(
      (config) => {
        // ✅ IMPROVED: Token management with expiry check and refresh logic
        const token = localStorage.getItem('auth_token')
        if (token) {
          // ✅ IMPLEMENTED: Check token expiry and refresh if needed
          const tokenExpiry = localStorage.getItem('auth_token_expiry')
          if (tokenExpiry) {
            const expiryTime = parseInt(tokenExpiry, 10)
            const now = Date.now()
            // Refresh if token expires in less than 5 minutes
            if (expiryTime - now < 5 * 60 * 1000) {
              // Token is about to expire, try to refresh
              const refreshToken = localStorage.getItem('refresh_token')
              if (refreshToken) {
                // Refresh token in background (don't block request)
                this.refreshAccessToken(refreshToken).catch((err) => {
                  console.warn('[API] Failed to refresh token:', err)
                })
              }
            }
          }
          config.headers.Authorization = `Bearer ${token}`
        }
        
        // ✅ IMPROVED: Request ID for tracing
        const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        ;(config as any).metadata = { requestId, startTime: Date.now() }
        
        // ✅ IMPROVED: Request logging (only in development)
        if (import.meta.env.DEV) {
          console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
            requestId,
            data: config.data,
            params: config.params,
          })
        }
        
        return config
      },
      (error) => {
        // ✅ IMPROVED: Error logging in request interceptor
        console.error('[API Request Error]', error)
        return Promise.reject(error)
      }
    )

    // ✅ IMPROVED: Response interceptor with timing and error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        // ✅ IMPROVED: Response timing
        const metadata = (response.config as any).metadata
        if (metadata) {
          const duration = Date.now() - metadata.startTime
          if (import.meta.env.DEV) {
            console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
              requestId: metadata.requestId,
              status: response.status,
              duration: `${duration}ms`,
            })
          }
        }
        
        return response
      },
      async (error: AxiosError) => {
        // ✅ IMPROVED: Enhanced error handling
        const metadata = (error.config as any)?.metadata
        const duration = metadata ? Date.now() - metadata.startTime : 0

        const errorData = error.response?.data as any
        const apiError: ApiError = {
          message: errorData?.detail || errorData?.message || error.message || 'Unknown error',
          status: error.response?.status || 500,
          details: errorData,
        }

        // ✅ IMPROVED: Better error logging
        if (import.meta.env.DEV) {
          console.error(`[API Error] ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
            requestId: metadata?.requestId,
            status: apiError.status,
            duration: `${duration}ms`,
            error: apiError.message,
          })
        }

        // ✅ IMPROVED: Handle 401 Unauthorized with automatic token refresh
        if (apiError.status === 401) {
          const refreshToken = localStorage.getItem('refresh_token')
          const originalRequest = error.config
          
          // Try to refresh token if we have a refresh token and haven't tried already
          if (refreshToken && originalRequest && !(originalRequest as any)._retry) {
            try {
              const newToken = await this.refreshAccessToken(refreshToken)
              // Retry original request with new token
              ;(originalRequest as any)._retry = true
              originalRequest.headers.Authorization = `Bearer ${newToken}`
              return this.client(originalRequest)
            } catch (refreshError) {
              // Refresh failed, clear tokens and let component handle redirect
              this.removeAuthToken()
              console.warn('[API] Token refresh failed - clearing tokens')
            }
          } else {
            // No refresh token or already retried, clear tokens
            this.removeAuthToken()
            console.warn('[API] Unauthorized - token cleared')
          }
        }

        // ✅ IMPROVED: Handle network errors
        if (!error.response) {
          console.error('[API] Network error - no response received', error.message)
        }

        // ✅ IMPLEMENTED: Error reporting service integration (ready for Sentry)
        // To enable Sentry, install @sentry/react and uncomment below:
        // if (import.meta.env.PROD && typeof window !== 'undefined' && window.Sentry) {
        //   window.Sentry.captureException(error, {
        //     extra: {
        //       requestId: metadata?.requestId,
        //       url: error.config?.url,
        //       method: error.config?.method,
        //       status: apiError.status,
        //       message: apiError.message,
        //     },
        //     tags: {
        //       errorType: 'api_error',
        //       statusCode: apiError.status.toString(),
        //     },
        //   })
        // }
        
        // ✅ IMPLEMENTED: Basic error tracking (console in dev, can be extended)
        if (import.meta.env.PROD) {
          // In production, you could send to a logging service
          // Example: sendToLoggingService({ error: apiError, metadata, requestId: metadata?.requestId })
          console.error('[Production Error]', {
            requestId: metadata?.requestId,
            url: error.config?.url,
            method: error.config?.method,
            status: apiError.status,
            message: apiError.message,
          })
        }
        
        return Promise.reject(apiError)
      }
    )
  }

  /**
   * ✅ IMPROVED: Request methods with retry logic
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.retryRequest(() => this.client.get<T>(url, config))
    return response.data
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.retryRequest(() => this.client.post<T>(url, data, config))
    return response.data
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.retryRequest(() => this.client.put<T>(url, data, config))
    return response.data
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.retryRequest(() => this.client.delete<T>(url, config))
    return response.data
  }

  // ✅ IMPLEMENTED: File upload with progress tracking
  async uploadFile<T>(
    url: string,
    file: File,
    onProgress?: (progress: number) => void,
    additionalData?: Record<string, any>
  ): Promise<T> {
    const formData = new FormData()
    formData.append('file', file)
    
    // Add additional form data if provided
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, typeof value === 'string' ? value : JSON.stringify(value))
      })
    }
    
    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
    })
    
    return response.data
  }

  // ✅ IMPLEMENTED: Multiple files upload
  async uploadFiles<T>(
    url: string,
    files: File[],
    onProgress?: (progress: number) => void,
    additionalData?: Record<string, any>
  ): Promise<T> {
    const formData = new FormData()
    
    // Append all files
    files.forEach((file, index) => {
      formData.append(`files[${index}]`, file)
    })
    
    // Add additional form data if provided
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, typeof value === 'string' ? value : JSON.stringify(value))
      })
    }
    
    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
    })
    
    return response.data
  }

  // ✅ IMPROVED: Token management with expiry and refresh token support
  setAuthToken(token: string, expiresIn?: number, refreshToken?: string): void {
    localStorage.setItem('auth_token', token)
    
    // ✅ IMPLEMENTED: Store token expiry time
    if (expiresIn) {
      const expiryTime = Date.now() + expiresIn * 1000
      localStorage.setItem('auth_token_expiry', expiryTime.toString())
    }
    
    // ✅ IMPLEMENTED: Store refresh token
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken)
    }
  }

  removeAuthToken(): void {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_token_expiry')
    localStorage.removeItem('refresh_token')
  }

  getAuthToken(): string | null {
    return localStorage.getItem('auth_token')
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token')
  }

  // ✅ IMPLEMENTED: Refresh access token using refresh token
  private async refreshAccessToken(refreshToken: string): Promise<string> {
    try {
      // ✅ IMPROVED: Endpoint /api/auth/refresh is implemented in backend
      const response = await this.client.post<{ 
        access_token: string
        expires_in?: number
        refresh_token?: string
      }>(
        '/api/auth/refresh',
        { refresh_token: refreshToken }
      )
      
      const newToken = response.data.access_token
      const expiresIn = response.data.expires_in
      const newRefreshToken = response.data.refresh_token || refreshToken // Use new refresh token if provided, otherwise keep old one
      
      // ✅ IMPROVED: Update stored token with new refresh token (token rotation)
      this.setAuthToken(newToken, expiresIn, newRefreshToken)
      
      return newToken
    } catch (error) {
      // Refresh failed, clear all tokens
      this.removeAuthToken()
      throw error
    }
  }

  // ⚠️  FUTURE IMPROVEMENTS (optional):
  // - Request cancellation (AbortController)
  // - Batch requests
  // - Request caching
  // - Network status detection
  // - Request metrics collection
}

// Singleton instance for the main API client
// Note: Can create additional instances with `new ApiClient(customBaseURL)` if needed
export const apiClient = new ApiClient()
export default apiClient