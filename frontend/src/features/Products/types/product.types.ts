/**
 * Product Types
 * Type definitions for the Products feature
 */

// Product Category Enum
export enum ProductCategory {
  ELECTRONICS = 'Electronics',
  CLOTHING = 'Clothing',
  HOME = 'Home',
  SPORTS = 'Sports',
  BOOKS = 'Books',
  TOYS = 'Toys',
  FOOD = 'Food',
  OTHER = 'Other',
}

// Product Status
export type ProductStatus = 'active' | 'inactive' | 'out_of_stock' | 'discontinued'

// Main Product Interface
export interface Product {
  id: number
  name: string
  price: number
  stock: number
  category: ProductCategory | string
  description?: string
  image?: string
  images?: string[] // Array of image URLs
  sku?: string
  isActive?: boolean
  status?: ProductStatus
  rating?: number // Average rating (0-5)
  reviewCount?: number
  weight?: number // in kg
  dimensions?: {
    length: number
    width: number
    height: number
  }
  tags?: string[]
  createdAt?: string
  updatedAt?: string
}

// Product Filters for Search/List
export interface ProductFilters {
  page?: number
  limit?: number
  search?: string
  category?: ProductCategory | string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  sortBy?: 'name' | 'price' | 'rating' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
  tags?: string[]
}

// Product List Response (Paginated)
export interface ProductListResponse {
  data: Product[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// Create Product Data
export interface CreateProductData {
  name: string
  price: number
  stock: number
  category: ProductCategory | string
  description?: string
  image?: string
  images?: string[]
  sku?: string
  tags?: string[]
}

// Update Product Data (Partial)
export interface UpdateProductData extends Partial<CreateProductData> {
  isActive?: boolean
  status?: ProductStatus
}

// Product Card Props
export interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
  onAddToWishlist?: (product: Product) => void
  onClick?: (product: Product) => void
  className?: string
  showActions?: boolean
}

// Product List Props
export interface ProductListProps {
  products: Product[]
  loading?: boolean
  error?: Error | null
  onProductClick?: (product: Product) => void
  onAddToCart?: (product: Product) => void
  gridColumns?: number
  emptyMessage?: string
}

