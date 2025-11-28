/**
 * ProductCard Component
 * Displays a single product in a card format
 */

import React from 'react'
import { Card, Button, Tag, Typography, Space, Badge } from 'antd'
import { ShoppingCartOutlined, HeartOutlined, HeartFilled } from '@ant-design/icons'
import type { ProductCardProps } from '../../types/product.types'
import { useWishlist } from '@features/Wishlist/store/WishlistContext'
import {
  formatPrice,
  getProductImageUrl,
  isProductInStock,
  getStockStatus,
} from '../../utils/productHelpers'
import styles from './ProductCard.module.css'

const { Meta } = Card
const { Text, Title } = Typography

/**
 * ProductCard Component
 * Optimized with React.memo to prevent unnecessary re-renders
 */
export const ProductCard: React.FC<ProductCardProps> = React.memo<ProductCardProps>(({
  product,
  onAddToCart,
  onAddToWishlist,
  onClick,
  className,
  showActions = true,
}) => {
  const stockStatus = getStockStatus(product)
  const inStock = isProductInStock(product)
  const { toggleItem, isInWishlist: checkInWishlist } = useWishlist()
  const inWishlist = checkInWishlist(product.id)

  const handleCardClick = () => {
    if (onClick) {
      onClick(product)
    }
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onAddToCart && inStock) {
      onAddToCart(product)
    }
  }

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleItem(product)
    // Also call the optional callback if provided
    if (onAddToWishlist) {
      onAddToWishlist(product)
    }
  }

  return (
    <Card
      hoverable
      className={`${styles.productCard} ${className || ''}`}
      cover={
        <div className={styles.imageContainer} onClick={handleCardClick}>
          <img
            alt={product.name}
            src={getProductImageUrl(product)}
            className={styles.productImage}
            onError={(e) => {
              // Fallback to placeholder on error - using more reliable service
              const target = e.target as HTMLImageElement
              const encodedName = encodeURIComponent(product.name.substring(0, 20))
              target.src = `https://placehold.co/300x200/1890ff/ffffff?text=${encodedName}`
            }}
          />
          {!inStock && (
            <div className={styles.outOfStockOverlay}>
              <Text strong className={styles.outOfStockText}>
                Out of Stock
              </Text>
            </div>
          )}
        </div>
      }
      actions={
        showActions
          ? [
              <Button
                key="cart"
                type="primary"
                icon={<ShoppingCartOutlined />}
                onClick={handleAddToCart}
                disabled={!inStock}
                className={styles.actionButton}
              >
                Add to Cart
              </Button>,
              <Button
                key="wishlist"
                icon={inWishlist ? <HeartFilled /> : <HeartOutlined />}
                onClick={handleToggleWishlist}
                className={styles.actionButton}
                type={inWishlist ? 'primary' : 'default'}
                danger={inWishlist}
              >
                {inWishlist ? 'In Wishlist' : 'Wishlist'}
              </Button>,
            ]
          : undefined
      }
    >
      <Meta
        title={
          <div className={styles.titleContainer}>
            <Title level={5} className={styles.productName} onClick={handleCardClick}>
              {product.name}
            </Title>
            <Space>
              <Tag color="blue">{product.category}</Tag>
              {product.rating && (
                <Badge
                  count={`★ ${product.rating.toFixed(1)}`}
                  style={{ backgroundColor: '#52c41a' }}
                />
              )}
            </Space>
          </div>
        }
        description={
          <div className={styles.descriptionContainer}>
            {product.description && (
              <Text
                ellipsis
                className={styles.productDescription}
              >
                {product.description}
              </Text>
            )}
            <div className={styles.priceContainer}>
              <Title level={4} className={styles.productPrice}>
                {formatPrice(product.price)}
              </Title>
              <Tag color={stockStatus.color === 'green' ? 'success' : stockStatus.color === 'orange' ? 'warning' : 'error'}>
                {stockStatus.message}
              </Tag>
            </div>
            {product.sku && (
              <Text type="secondary" className={styles.sku}>
                SKU: {product.sku}
              </Text>
            )}
          </div>
        }
      />
    </Card>
  )
}, (prevProps, nextProps) => {
  // Custom comparison function to prevent unnecessary re-renders
  // Only re-render if product data or callbacks change
  return (
    prevProps.product.id === nextProps.product.id &&
    prevProps.product.price === nextProps.product.price &&
    prevProps.product.stock === nextProps.product.stock &&
    prevProps.product.name === nextProps.product.name &&
    prevProps.showActions === nextProps.showActions &&
    prevProps.className === nextProps.className
  )
})

ProductCard.displayName = 'ProductCard'

export default ProductCard

