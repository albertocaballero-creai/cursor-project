/**
 * ProductDetailPage
 * Page for displaying detailed information about a single product
 */

import React, { useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Row,
  Col,
  Typography,
  Button,
  Card,
  Tag,
  Space,
  Spin,
  Alert,
  Descriptions,
  Image,
} from 'antd'
import {
  ShoppingCartOutlined,
  HeartOutlined,
  HeartFilled,
  ArrowLeftOutlined,
} from '@ant-design/icons'
import { useProduct } from '../hooks/useProducts'
import { useCart } from '@features/Cart/store/CartContext'
import { useWishlist } from '@features/Wishlist/store/WishlistContext'
import {
  formatPrice,
  getProductImageUrl,
  isProductInStock,
  getStockStatus,
  getProductRating,
} from '../utils/productHelpers'
import styles from './ProductDetailPage.module.css'

const { Title, Paragraph, Text } = Typography

/**
 * ProductDetailPage Component
 */
export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const productId = id ? parseInt(id, 10) : null

  const { data: product, isLoading, error } = useProduct(productId)
  const { addItem } = useCart()
  const { toggleItem, isInWishlist: checkInWishlist } = useWishlist()
  const inStock = product ? isProductInStock(product) : false
  const inWishlist = product ? checkInWishlist(product.id) : false

  const handleAddToCart = useCallback(() => {
    if (product && inStock) {
      addItem(product, 1)
    }
  }, [product, inStock, addItem])

  const handleToggleWishlist = useCallback(() => {
    if (product) {
      toggleItem(product)
    }
  }, [product, toggleItem])

  const handleBack = useCallback(() => {
    navigate('/products')
  }, [navigate])

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Spin size="large">
          <div style={{ padding: '50px', textAlign: 'center' }}>
            <div>Loading product details...</div>
          </div>
        </Spin>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <Alert
          message="Error Loading Product"
          description={error.message || 'Product not found'}
          type="error"
          showIcon
          action={
            <Button size="small" onClick={handleBack}>
              Go Back
            </Button>
          }
        />
      </div>
    )
  }

  if (!product) {
    return (
      <div className={styles.errorContainer}>
        <Alert
          message="Product Not Found"
          description="The product you are looking for does not exist."
          type="warning"
          showIcon
          action={
            <Button size="small" onClick={handleBack}>
              Go Back
            </Button>
          }
        />
      </div>
    )
  }

  const stockStatus = getStockStatus(product)
  // inStock is already defined above

  return (
    <div className={styles.productDetailPage}>
      {/* Back Button */}
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={handleBack}
        className={styles.backButton}
      >
        Back to Products
      </Button>

      <Row gutter={[32, 32]}>
        {/* Product Images */}
        <Col xs={24} sm={24} md={12} lg={10}>
          <Card className={styles.imageCard}>
            <Image
              src={getProductImageUrl(product)}
              alt={product.name}
              className={styles.productImage}
              preview={{
                mask: 'View Full Size',
              }}
              fallback="https://placehold.co/500x500/1890ff/ffffff?text=Image+Not+Available"
            />
            {product.images && product.images.length > 1 && (
              <div className={styles.imageThumbnails}>
                {product.images.slice(0, 4).map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className={styles.thumbnail}
                  />
                ))}
              </div>
            )}
          </Card>
        </Col>

        {/* Product Information */}
        <Col xs={24} sm={24} md={12} lg={14}>
          <div className={styles.productInfo}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              {/* Title and Category */}
              <div>
                <Tag color="blue" className={styles.categoryTag}>
                  {product.category}
                </Tag>
                <Title level={1} className={styles.productTitle}>
                  {product.name}
                </Title>
                {product.rating && (
                  <Text className={styles.rating}>
                    {getProductRating(product)}
                    {product.reviewCount && (
                      <Text type="secondary">
                        {' '}
                        ({product.reviewCount} reviews)
                      </Text>
                    )}
                  </Text>
                )}
              </div>

              {/* Price and Stock */}
              <div className={styles.priceSection}>
                <Title level={2} className={styles.price}>
                  {formatPrice(product.price)}
                </Title>
                <Tag
                  color={
                    stockStatus.color === 'green'
                      ? 'success'
                      : stockStatus.color === 'orange'
                      ? 'warning'
                      : 'error'
                  }
                  className={styles.stockTag}
                >
                  {stockStatus.message}
                </Tag>
              </div>

              {/* Description */}
              {product.description && (
                <Card className={styles.descriptionCard}>
                  <Title level={4}>Description</Title>
                  <Paragraph>{product.description}</Paragraph>
                </Card>
              )}

              {/* Product Details */}
              <Card className={styles.detailsCard}>
                <Descriptions title="Product Details" bordered column={1}>
                  {product.sku && (
                    <Descriptions.Item label="SKU">
                      {product.sku}
                    </Descriptions.Item>
                  )}
                  <Descriptions.Item label="Stock">
                    {product.stock} units available
                  </Descriptions.Item>
                  <Descriptions.Item label="Category">
                    {product.category}
                  </Descriptions.Item>
                  {product.weight && (
                    <Descriptions.Item label="Weight">
                      {product.weight} kg
                    </Descriptions.Item>
                  )}
                  {product.dimensions && (
                    <Descriptions.Item label="Dimensions">
                      {product.dimensions.length} x {product.dimensions.width} x{' '}
                      {product.dimensions.height} cm
                    </Descriptions.Item>
                  )}
                  {product.tags && product.tags.length > 0 && (
                    <Descriptions.Item label="Tags">
                      <Space wrap>
                        {product.tags.map((tag) => (
                          <Tag key={tag}>{tag}</Tag>
                        ))}
                      </Space>
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </Card>

              {/* Action Buttons */}
              <Space size="large" className={styles.actionButtons}>
                <Button
                  type="primary"
                  size="large"
                  icon={<ShoppingCartOutlined />}
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={styles.addToCartButton}
                >
                  {inStock ? 'Add to Cart' : 'Out of Stock'}
                </Button>
                <Button
                  size="large"
                  icon={inWishlist ? <HeartFilled /> : <HeartOutlined />}
                  onClick={handleToggleWishlist}
                  type={inWishlist ? 'primary' : 'default'}
                  danger={inWishlist}
                >
                  {inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                </Button>
              </Space>
            </Space>
          </div>
        </Col>
      </Row>
    </div>
  )
}

export default ProductDetailPage

