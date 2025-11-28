/**
 * ProductList Component
 * Displays a grid of product cards
 */

import React from 'react'
import { Row, Col, Empty, Spin, Alert } from 'antd'
import { ProductCard } from '../ProductCard'
import type { ProductListProps } from '../../types/product.types'
import styles from './ProductList.module.css'

/**
 * ProductList Component
 */
export const ProductList: React.FC<ProductListProps> = ({
  products,
  loading = false,
  error = null,
  onProductClick,
  onAddToCart,
  gridColumns = 4,
  emptyMessage = 'No products found',
}) => {
  // Loading state
  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <Spin size="large">
          <div style={{ padding: '50px', textAlign: 'center' }}>
            <div>Loading products...</div>
          </div>
        </Spin>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <Alert
        message="Error Loading Products"
        description={error.message || 'An error occurred while loading products'}
        type="error"
        showIcon
        className={styles.errorAlert}
      />
    )
  }

  // Empty state
  if (!products || products.length === 0) {
    return (
      <div className={styles.emptyContainer}>
        <Empty
          description={emptyMessage}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    )
  }

  // Calculate column spans for responsive grid
  const getColSpan = () => {
    if (gridColumns === 1) return { xs: 24, sm: 24, md: 24, lg: 24, xl: 24 }
    if (gridColumns === 2) return { xs: 24, sm: 12, md: 12, lg: 12, xl: 12 }
    if (gridColumns === 3) return { xs: 24, sm: 12, md: 8, lg: 8, xl: 8 }
    if (gridColumns === 4) return { xs: 24, sm: 12, md: 12, lg: 6, xl: 6 }
    if (gridColumns === 6) return { xs: 24, sm: 12, md: 8, lg: 4, xl: 4 }
    // Default to 4 columns
    return { xs: 24, sm: 12, md: 12, lg: 6, xl: 6 }
  }

  const colSpan = getColSpan()

  return (
    <div className={styles.productListContainer}>
      <Row gutter={[24, 24]} className={styles.productGrid}>
        {products.map((product) => (
          <Col key={product.id} {...colSpan}>
            <ProductCard
              product={product}
              onAddToCart={onAddToCart}
              onClick={onProductClick}
              showActions={true}
            />
          </Col>
        ))}
      </Row>
    </div>
  )
}

export default ProductList

