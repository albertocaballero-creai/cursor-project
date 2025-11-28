/**
 * Wishlist Page
 * Displays wishlist items
 */

import React from 'react'
import { Card, Button, Row, Col, Empty, Typography, Space, message } from 'antd'
import { DeleteOutlined, ShoppingCartOutlined } from '@ant-design/icons'
import { useWishlist } from '../store/WishlistContext'
import { useCart } from '@features/Cart/store/CartContext'
import { useNavigate } from 'react-router-dom'
import { formatPrice } from '@features/Products/utils/productHelpers'
import { ProductCard } from '@features/Products/components/ProductCard'

const { Title } = Typography

export const WishlistPage: React.FC = () => {
  const { items, removeItem, clearWishlist } = useWishlist()
  const { addItem } = useCart()
  const navigate = useNavigate()

  const handleAddToCart = (product: any) => {
    addItem(product, 1)
    message.success(`${product.name} added to cart!`)
  }

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Your wishlist is empty"
        >
          <Button type="primary" onClick={() => navigate('/products')}>
            Browse Products
          </Button>
        </Empty>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2}>My Wishlist ({items.length} items)</Title>
        <Space>
          <Button onClick={clearWishlist}>Clear Wishlist</Button>
          <Button type="primary" onClick={() => navigate('/products')}>
            Continue Shopping
          </Button>
        </Space>
      </div>

      <Row gutter={[24, 24]}>
        {items.map((product) => (
          <Col key={product.id} xs={24} sm={12} md={8} lg={6}>
            <Card
              hoverable
              cover={
                <div style={{ height: '200px', overflow: 'hidden' }}>
                  <img
                    alt={product.name}
                    src={product.image || `https://placehold.co/300x200/1890ff/ffffff?text=${product.name.substring(0, 10)}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      const encodedName = encodeURIComponent(product.name.substring(0, 20))
                      target.src = `https://placehold.co/300x200/1890ff/ffffff?text=${encodedName}`
                    }}
                  />
                </div>
              }
              actions={[
                <Button
                  key="cart"
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  onClick={() => handleAddToCart(product)}
                  size="small"
                >
                  Add to Cart
                </Button>,
                <Button
                  key="remove"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => removeItem(product.id)}
                  size="small"
                >
                  Remove
                </Button>,
              ]}
            >
              <Card.Meta
                title={
                  <div>
                    <div style={{ marginBottom: '8px' }}>{product.name}</div>
                  </div>
                }
                description={
                  <div>
                    <div style={{ marginTop: '8px' }}>
                      <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
                        {formatPrice(product.price)}
                      </Title>
                    </div>
                  </div>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  )
}

export default WishlistPage

