/**
 * Products API Service
 * Handles all API calls related to products
 */

import apiClient from '@shared/services/apiClient'
import type {
  Product,
  ProductFilters,
  ProductListResponse,
  CreateProductData,
  UpdateProductData,
} from '../types/product.types'

/**
 * Get list of products with optional filters
 */
export async function getProducts(
  filters?: ProductFilters
): Promise<ProductListResponse> {
  try {
    const params = new URLSearchParams()
    
    if (filters?.page) params.append('page', filters.page.toString())
    if (filters?.limit) params.append('limit', filters.limit.toString())
    if (filters?.search) params.append('search', filters.search)
    if (filters?.category) params.append('category', filters.category)
    if (filters?.minPrice) params.append('min_price', filters.minPrice.toString())
    if (filters?.maxPrice) params.append('max_price', filters.maxPrice.toString())
    if (filters?.inStock !== undefined) params.append('in_stock', filters.inStock.toString())
    if (filters?.sortBy) params.append('sort_by', filters.sortBy)
    if (filters?.sortOrder) params.append('sort_order', filters.sortOrder)
    if (filters?.tags?.length) {
      filters.tags.forEach(tag => params.append('tags', tag))
    }

    const queryString = params.toString()
    const url = `/api/products${queryString ? `?${queryString}` : ''}`
    
    const response = await apiClient.get<ProductListResponse>(url)
    
    // Ensure response has the expected structure
    if (response && Array.isArray(response.data)) {
      return {
        data: response.data,
        total: response.total || response.data.length,
        page: response.page || 1,
        limit: response.limit || response.data.length,
        totalPages: response.totalPages || Math.ceil((response.total || response.data.length) / (response.limit || response.data.length)),
      }
    }
    
    // Fallback for non-paginated responses
    if (Array.isArray(response)) {
      return {
        data: response,
        total: response.length,
        page: 1,
        limit: response.length,
        totalPages: 1,
      }
    }
    
    throw new Error('Invalid response format from API')
  } catch (error) {
    console.error('Error fetching products:', error)
    throw error
  }
}

/**
 * Get a single product by ID
 */
export async function getProduct(id: number): Promise<Product> {
  try {
    const response = await apiClient.get<Product>(`/api/products/${id}`)
    
    // Handle both direct product response and wrapped response
    if (response && typeof response === 'object' && 'id' in response) {
      return response as Product
    }
    
    // Handle wrapped response
    if (response && typeof response === 'object' && 'data' in response) {
      return (response as any).data as Product
    }
    
    throw new Error('Invalid product response format')
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error)
    throw error
  }
}

/**
 * Create a new product
 */
export async function createProduct(data: CreateProductData): Promise<Product> {
  try {
    const response = await apiClient.post<Product>('/api/products', data)
    
    // Handle both direct and wrapped responses
    if (response && typeof response === 'object' && 'id' in response) {
      return response as Product
    }
    
    if (response && typeof response === 'object' && 'data' in response) {
      return (response as any).data as Product
    }
    
    throw new Error('Invalid create product response format')
  } catch (error) {
    console.error('Error creating product:', error)
    throw error
  }
}

/**
 * Update an existing product
 */
export async function updateProduct(
  id: number,
  data: UpdateProductData
): Promise<Product> {
  try {
    const response = await apiClient.put<Product>(`/api/products/${id}`, data)
    
    // Handle both direct and wrapped responses
    if (response && typeof response === 'object' && 'id' in response) {
      return response as Product
    }
    
    if (response && typeof response === 'object' && 'data' in response) {
      return (response as any).data as Product
    }
    
    throw new Error('Invalid update product response format')
  } catch (error) {
    console.error(`Error updating product ${id}:`, error)
    throw error
  }
}

/**
 * Delete a product
 */
export async function deleteProduct(id: number): Promise<void> {
  try {
    await apiClient.delete(`/api/products/${id}`)
  } catch (error) {
    console.error(`Error deleting product ${id}:`, error)
    throw error
  }
}

/**
 * Search products by query string
 */
export async function searchProducts(query: string): Promise<Product[]> {
  try {
    const response = await getProducts({ search: query, limit: 50 })
    return response.data
  } catch (error) {
    console.error('Error searching products:', error)
    throw error
  }
}

// Export all API functions
export const productsApi = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
}

export default productsApi

