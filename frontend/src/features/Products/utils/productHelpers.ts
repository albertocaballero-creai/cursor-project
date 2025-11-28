/**
 * Product Helper Functions
 * Utility functions for product-related operations
 */

import type { Product, ProductFilters } from '../types/product.types'

/**
 * Format price as currency
 */
export function formatPrice(price: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
}

/**
 * Format product name with max length
 */
export function formatProductName(name: string, maxLength: number = 50): string {
  if (name.length <= maxLength) {
    return name
  }
  return `${name.substring(0, maxLength)}...`
}

/**
 * Get product image URL
 * Returns the first image from images array, or the single image, or a placeholder
 */
export function getProductImageUrl(product: Product, index: number = 0): string {
  // If product has images array, use the specified index
  if (product.images && product.images.length > 0) {
    return product.images[index] || product.images[0]
  }
  
  // If product has single image, use it
  if (product.image) {
    return product.image
  }
  
  // Return placeholder image - using a more reliable placeholder service
  // Fixed: Using placeholder.com instead of via.placeholder.com for better reliability
  const encodedName = encodeURIComponent(product.name.substring(0, 20))
  return `https://placehold.co/300x200/1890ff/ffffff?text=${encodedName}`
}

/**
 * Check if product is in stock
 */
export function isProductInStock(product: Product): boolean {
  return (product.stock ?? 0) > 0 && (product.isActive !== false)
}

/**
 * Calculate discount percentage
 */
export function calculateDiscount(originalPrice: number, currentPrice: number): number {
  if (originalPrice <= 0 || currentPrice >= originalPrice) {
    return 0
  }
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
}

/**
 * Validate product data
 */
export function validateProductData(data: any): boolean {
  if (!data) return false
  
  const requiredFields = ['name', 'price', 'stock', 'category']
  
  for (const field of requiredFields) {
    if (!(field in data)) {
      return false
    }
  }
  
  // Validate price is positive
  if (typeof data.price !== 'number' || data.price < 0) {
    return false
  }
  
  // Validate stock is non-negative integer
  if (typeof data.stock !== 'number' || data.stock < 0 || !Number.isInteger(data.stock)) {
    return false
  }
  
  return true
}

/**
 * Sort products by specified field
 */
export function sortProducts(
  products: Product[],
  sortBy: 'name' | 'price' | 'rating' | 'createdAt' = 'name',
  sortOrder: 'asc' | 'desc' = 'asc'
): Product[] {
  const sorted = [...products].sort((a, b) => {
    let aValue: any
    let bValue: any
    
    switch (sortBy) {
      case 'name':
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case 'price':
        aValue = a.price
        bValue = b.price
        break
      case 'rating':
        aValue = a.rating ?? 0
        bValue = b.rating ?? 0
        break
      case 'createdAt':
        aValue = a.createdAt ? new Date(a.createdAt).getTime() : 0
        bValue = b.createdAt ? new Date(b.createdAt).getTime() : 0
        break
      default:
        return 0
    }
    
    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1
    return 0
  })
  
  return sorted
}

/**
 * Filter products based on filters
 */
export function filterProducts(
  products: Product[],
  filters: ProductFilters
): Product[] {
  let filtered = [...products]
  
  // Filter by search (name or description)
  if (filters.search) {
    const searchLower = filters.search.toLowerCase()
    filtered = filtered.filter(
      (product) =>
        product.name.toLowerCase().includes(searchLower) ||
        product.description?.toLowerCase().includes(searchLower)
    )
  }
  
  // Filter by category
  if (filters.category) {
    filtered = filtered.filter((product) => product.category === filters.category)
  }
  
  // Filter by price range
  if (filters.minPrice !== undefined) {
    filtered = filtered.filter((product) => product.price >= filters.minPrice!)
  }
  
  if (filters.maxPrice !== undefined) {
    filtered = filtered.filter((product) => product.price <= filters.maxPrice!)
  }
  
  // Filter by stock availability
  if (filters.inStock !== undefined) {
    filtered = filtered.filter((product) => isProductInStock(product) === filters.inStock)
  }
  
  // Filter by tags
  if (filters.tags && filters.tags.length > 0) {
    filtered = filtered.filter((product) =>
      filters.tags!.some((tag) => product.tags?.includes(tag))
    )
  }
  
  // Sort if specified
  if (filters.sortBy) {
    filtered = sortProducts(filtered, filters.sortBy, filters.sortOrder || 'asc')
  }
  
  return filtered
}

/**
 * Get product rating display
 */
export function getProductRating(product: Product): string {
  if (!product.rating) {
    return 'No ratings'
  }
  
  const stars = '★'.repeat(Math.floor(product.rating))
  const halfStar = product.rating % 1 >= 0.5 ? '½' : ''
  const emptyStars = '☆'.repeat(5 - Math.ceil(product.rating))
  
  return `${stars}${halfStar}${emptyStars} (${product.rating.toFixed(1)})`
}

/**
 * Get stock status message
 */
export function getStockStatus(product: Product): { message: string; color: string } {
  if (!isProductInStock(product)) {
    return { message: 'Out of Stock', color: 'red' }
  }
  
  if (product.stock < 10) {
    return { message: `Only ${product.stock} left`, color: 'orange' }
  }
  
  return { message: 'In Stock', color: 'green' }
}

