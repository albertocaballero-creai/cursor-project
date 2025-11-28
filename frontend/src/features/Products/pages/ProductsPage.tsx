/**
 * ProductsPage
 * Main page for displaying the list of products
 */

import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Typography, Input, Select, Row, Col, Button, Card, Modal, InputNumber, Space, Pagination } from 'antd'
import { SearchOutlined, FilterOutlined } from '@ant-design/icons'
import { ProductList } from '../components/ProductList'
import { useProducts } from '../hooks/useProducts'
import { useCart } from '@features/Cart/store/CartContext'
import type { Product, ProductFilters } from '../types/product.types'
import { ProductCategory } from '../types/product.types'
import styles from './ProductsPage.module.css'

const { Title } = Typography
const { Search } = Input
const { Option } = Select

/**
 * ProductsPage Component
 * Optimized with useCallback for better performance
 */
export const ProductsPage: React.FC = () => {
  const navigate = useNavigate()
  const [filters, setFilters] = useState<ProductFilters>({
    page: 1,
    limit: 12,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [isAdvancedFiltersVisible, setIsAdvancedFiltersVisible] = useState(false)
  const [advancedFilters, setAdvancedFilters] = useState<{
    minPrice?: number
    maxPrice?: number
  }>({})

  const { data, isLoading, error } = useProducts(filters)

  const handleProductClick = useCallback((product: Product) => {
    navigate(`/products/${product.id}`)
  }, [navigate])

  const { addItem } = useCart()

  const handleAddToCart = useCallback((product: Product) => {
    addItem(product, 1)
  }, [addItem])

  const handleSearch = useCallback((value: string) => {
    setSearchQuery(value)
    setFilters((prev) => ({
      ...prev,
      search: value || undefined,
      page: 1, // Reset to first page on new search
    }))
  }, [])

  const handleCategoryChange = useCallback((category: string) => {
    setFilters((prev) => ({
      ...prev,
      category: category || undefined,
      page: 1,
    }))
  }, [])

  const handleSortChange = useCallback((sortBy: string) => {
    const [field, order] = sortBy.split('-')
    setFilters((prev) => ({
      ...prev,
      sortBy: field as ProductFilters['sortBy'],
      sortOrder: order as 'asc' | 'desc',
    }))
  }, [])

  const handleOpenAdvancedFilters = useCallback(() => {
    setAdvancedFilters({
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    })
    setIsAdvancedFiltersVisible(true)
  }, [filters.minPrice, filters.maxPrice])

  const handleApplyAdvancedFilters = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      minPrice: advancedFilters.minPrice,
      maxPrice: advancedFilters.maxPrice,
      page: 1, // Reset to first page
    }))
    setIsAdvancedFiltersVisible(false)
  }, [advancedFilters])

  const handleClearAdvancedFilters = useCallback(() => {
    setAdvancedFilters({})
    setFilters((prev) => {
      const { minPrice, maxPrice, ...rest } = prev
      return { ...rest, page: 1 }
    })
    setIsAdvancedFiltersVisible(false)
  }, [])

  // ✅ IMPLEMENTED: Pagination handler
  const handlePageChange = useCallback((page: number, pageSize?: number) => {
    setFilters((prev) => ({
      ...prev,
      page,
      limit: pageSize || prev.limit || 12,
    }))
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className={styles.productsPage}>
      {/* Header Section */}
      <div className={styles.headerSection}>
        <Title level={1} className={styles.pageTitle}>
          Products
        </Title>
        <p className={styles.pageDescription}>
          Browse our wide selection of products
        </p>
      </div>

      {/* Filters Section */}
      <Card className={styles.filtersCard}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={24} md={8} lg={8}>
            <Search
              placeholder="Search products..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onSearch={handleSearch}
              className={styles.searchInput}
            />
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Select
              placeholder="Category"
              allowClear
              size="large"
              style={{ width: '100%' }}
              onChange={handleCategoryChange}
            >
              {Object.values(ProductCategory).map((category) => (
                <Option key={category} value={category}>
                  {category}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Select
              placeholder="Sort by"
              size="large"
              style={{ width: '100%' }}
              defaultValue="name-asc"
              onChange={handleSortChange}
            >
              <Option value="name-asc">Name (A-Z)</Option>
              <Option value="name-desc">Name (Z-A)</Option>
              <Option value="price-asc">Price (Low to High)</Option>
              <Option value="price-desc">Price (High to Low)</Option>
              <Option value="createdAt-desc">Newest First</Option>
              <Option value="createdAt-asc">Oldest First</Option>
              {/* ✅ IMPLEMENTED: Rating sorting enabled */}
              <Option value="rating-desc">Rating (Highest)</Option>
            </Select>
          </Col>
          <Col xs={24} sm={24} md={4} lg={4}>
            <Button
              icon={<FilterOutlined />}
              size="large"
              block
              onClick={handleOpenAdvancedFilters}
            >
              More Filters
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Results Info */}
      {data && (
        <div className={styles.resultsInfo}>
          <Typography.Text type="secondary">
            Showing {data.data.length} of {data.total} products
          </Typography.Text>
        </div>
      )}

      {/* Products List */}
      <ProductList
        products={data?.data || []}
        loading={isLoading}
        error={error}
        onProductClick={handleProductClick}
        onAddToCart={handleAddToCart}
        gridColumns={4}
        emptyMessage={
          searchQuery
            ? `No products found matching "${searchQuery}"`
            : 'No products available'
        }
      />

      {/* Advanced Filters Modal */}
      <Modal
        title="Advanced Filters"
        open={isAdvancedFiltersVisible}
        onOk={handleApplyAdvancedFilters}
        onCancel={() => setIsAdvancedFiltersVisible(false)}
        okText="Apply Filters"
        cancelText="Cancel"
        width={500}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Typography.Text strong>Price Range</Typography.Text>
            <Row gutter={16} style={{ marginTop: 8 }}>
              <Col span={12}>
                <InputNumber
                  placeholder="Min Price"
                  prefix="$"
                  min={0}
                  style={{ width: '100%' }}
                  value={advancedFilters.minPrice}
                  onChange={(value) =>
                    setAdvancedFilters((prev) => ({
                      ...prev,
                      minPrice: value || undefined,
                    }))
                  }
                />
              </Col>
              <Col span={12}>
                <InputNumber
                  placeholder="Max Price"
                  prefix="$"
                  min={0}
                  style={{ width: '100%' }}
                  value={advancedFilters.maxPrice}
                  onChange={(value) =>
                    setAdvancedFilters((prev) => ({
                      ...prev,
                      maxPrice: value || undefined,
                    }))
                  }
                />
              </Col>
            </Row>
          </div>
          <Button type="link" onClick={handleClearAdvancedFilters} style={{ padding: 0 }}>
            Clear all filters
          </Button>
        </Space>
      </Modal>

      {/* ✅ IMPLEMENTED: Pagination component */}
      {data && data.totalPages > 1 && (
        <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'center' }}>
          <Pagination
            current={data.page}
            total={data.total}
            pageSize={data.limit}
            showSizeChanger
            showQuickJumper
            showTotal={(total, range) =>
              `${range[0]}-${range[1]} of ${total} products`
            }
            pageSizeOptions={['12', '24', '48', '96']}
            onChange={handlePageChange}
            onShowSizeChange={handlePageChange}
          />
        </div>
      )}
    </div>
  )
}

export default ProductsPage

