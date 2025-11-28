/**
 * Products Feature - Public API
 * Export all public components, hooks, and types
 */

// Components
export { ProductCard } from './components/ProductCard'
export { ProductList } from './components/ProductList'

// Pages
export { ProductsPage } from './pages/ProductsPage'
export { ProductDetailPage } from './pages/ProductDetailPage'

// Hooks
export {
  useProducts,
  useProduct,
  useSearchProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from './hooks/useProducts'

// Types
export type {
  Product,
  ProductFilters,
  ProductListResponse,
  CreateProductData,
  UpdateProductData,
  ProductCardProps,
  ProductListProps,
  ProductCategory,
  ProductStatus,
} from './types/product.types'

// Utils
export {
  formatPrice,
  formatProductName,
  getProductImageUrl,
  isProductInStock,
  calculateDiscount,
  validateProductData,
  sortProducts,
  filterProducts,
  getProductRating,
  getStockStatus,
} from './utils/productHelpers'

// Services
export { productsApi } from './services/productsApi'

