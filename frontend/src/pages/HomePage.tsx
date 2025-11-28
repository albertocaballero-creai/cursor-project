import React, { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Row, Col, Typography, Spin, Alert, Empty, Button, Tag } from 'antd'
import { ShoppingOutlined } from '@ant-design/icons'
import { useProducts } from '@features/Products/hooks/useProducts'
import { ProductCard } from '@features/Products/components/ProductCard'
import { useCart } from '@features/Cart/store/CartContext'
import type { Product } from '@shared/types'

const { Title, Paragraph, Text } = Typography

/**
 * HomePage Component
 * ✅ FIXED: Now uses real API data instead of mock
 * ✅ FIXED: Includes loading, error, and empty states
 * ✅ FIXED: Uses ProductCard component for consistency
 */
const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const { addItem } = useCart()

  // ✅ FIXED: Fetch products from API with limit for featured products
  const { data: productsResponse, isLoading, error } = useProducts({
    limit: 8, // Show 8 featured products
    is_active: true,
  })

  const products = productsResponse?.data || []

  // ✅ FIXED: Optimized handlers with useCallback
  const handleProductClick = useCallback((product: Product) => {
    navigate(`/products/${product.id}`)
  }, [navigate])

  const handleAddToCart = useCallback((product: Product) => {
    addItem(product, 1)
  }, [addItem])
  // ✅ FIXED: Loading state
  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" tip="Loading featured products...">
          <div style={{ padding: '50px' }} />
        </Spin>
      </div>
    )
  }

  // ✅ FIXED: Error state
  if (error) {
    return (
      <div>
        <Alert
          message="Error Loading Products"
          description="We couldn't load the featured products. Please try again later."
          type="error"
          showIcon
          action={
            <Button size="small" onClick={() => window.location.reload()}>
              Retry
            </Button>
          }
        />
      </div>
    )
  }

  // ✅ FIXED: Empty state
  if (!products || products.length === 0) {
    return (
      <div>
        <div style={{ 
          background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', 
          padding: '60px 0',
          borderRadius: '8px',
          marginBottom: '40px',
          color: 'white',
          textAlign: 'center'
        }}>
          <Title level={1} style={{ color: 'white', margin: 0 }}>
            Welcome to E-commerce Evolution
          </Title>
          <Paragraph style={{ fontSize: '18px', color: 'white', margin: '16px 0' }}>
            This is the base project that will evolve into a full-featured e-commerce platform
          </Paragraph>
        </div>

        <Empty
          description="No products available at the moment"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary" icon={<ShoppingOutlined />} onClick={() => navigate('/products')}>
            Browse All Products
          </Button>
        </Empty>
      </div>
    )
  }

  return (
    <div>
      {/* ✅ FIXED: Hero Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', 
        padding: '60px 0',
        borderRadius: '8px',
        marginBottom: '40px',
        color: 'white',
        textAlign: 'center'
      }}>
        <Title level={1} style={{ color: 'white', margin: 0 }}>
          Welcome to E-commerce Evolution
        </Title>
        <Paragraph style={{ fontSize: '18px', color: 'white', margin: '16px 0' }}>
          Discover our featured products and start shopping today
        </Paragraph>
      </div>

      {/* ✅ FIXED: Products Section with View All link */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <Title level={2} style={{ margin: 0 }}>
          Featured Products
        </Title>
        <Button type="link" onClick={() => navigate('/products')}>
          View All Products →
        </Button>
      </div>
      
      {/* ✅ FIXED: Uses ProductCard component for consistency */}
      <Row gutter={[24, 24]}>
        {products.map(product => (
          <Col key={product.id} xs={24} sm={12} md={8} lg={6}>
            <ProductCard
              product={product}
              onClick={handleProductClick}
              onAddToCart={handleAddToCart}
            />
          </Col>
        ))}
      </Row>

      {/* ❌ PROBLEMA: Info Section estática - should be dynamic/configurable */}
      {/* ❌ PROBLEMA: No analytics tracking en esta sección */}
      <div style={{ 
        marginTop: '60px', 
        padding: '40px',
        background: 'white',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <Title level={3}>Project Evolution Timeline</Title>
        {/* ❌ PROBLEMA: Timeline hardcodeada - should be component */}
        <Row gutter={[24, 16]} style={{ marginTop: '32px' }}>
          <Col span={6}>
            {/* ❌ PROBLEMA: Status hardcodeado - should be dynamic */}
            <Tag color="processing" style={{ padding: '8px 16px', fontSize: '14px' }}>
              Day 1: Clean Architecture (Backend)
            </Tag>
          </Col>
          <Col span={6}>
            <Tag color="default" style={{ padding: '8px 16px', fontSize: '14px' }}>
              Day 2: Products Feature (Frontend)
            </Tag>
          </Col>
          <Col span={6}>
            <Tag color="default" style={{ padding: '8px 16px', fontSize: '14px' }}>
              Day 3: Orders & Cart
            </Tag>
          </Col>
          <Col span={6}>
            <Tag color="default" style={{ padding: '8px 16px', fontSize: '14px' }}>
              Day 4: Authentication
            </Tag>
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default HomePage