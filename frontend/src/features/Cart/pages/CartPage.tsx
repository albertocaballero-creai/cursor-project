/**
 * Cart Page
 * Displays cart items and allows checkout
 */

import React from 'react'
import { Card, Button, Table, Space, Typography, Empty, InputNumber } from 'antd'
import { DeleteOutlined, ShoppingOutlined } from '@ant-design/icons'
import { useCart } from '../store/CartContext'
import { useNavigate } from 'react-router-dom'
import { formatPrice } from '@features/Products/utils/productHelpers'

const { Title, Text } = Typography

export const CartPage: React.FC = () => {
  const { items, total, removeItem, updateQuantity, clearCart } = useCart()
  const navigate = useNavigate()

  const columns = [
    {
      title: 'Product',
      dataIndex: 'product',
      key: 'product',
      render: (product: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src={product.image || `https://placehold.co/80x80/1890ff/ffffff?text=${product.name.substring(0, 10)}`}
            alt={product.name}
            style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
          />
          <div>
            <Text strong>{product.name}</Text>
            <br />
            <Text type="secondary">{product.category}</Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'product',
      key: 'price',
      render: (product: any) => formatPrice(product.price),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (quantity: number, record: any) => (
        <InputNumber
          min={1}
          max={record.product.stock || 999}
          value={quantity}
          onChange={(value) => updateQuantity(record.product.id, value || 1)}
        />
      ),
    },
    {
      title: 'Subtotal',
      key: 'subtotal',
      render: (_: any, record: any) => formatPrice(record.product.price * record.quantity),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeItem(record.product.id)}
        >
          Remove
        </Button>
      ),
    },
  ]

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Your cart is empty"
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
      <Title level={2}>Shopping Cart</Title>

      <Card>
        <Table
          columns={columns}
          dataSource={items}
          rowKey={(item) => item.product.id}
          pagination={false}
        />

        <div style={{ marginTop: 24, textAlign: 'right' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
              <Text strong>Total:</Text>
              <Title level={3} style={{ margin: 0 }}>
                {formatPrice(total)}
              </Title>
            </div>

            <Space>
              <Button onClick={clearCart}>Clear Cart</Button>
              <Button
                type="primary"
                size="large"
                icon={<ShoppingOutlined />}
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </Button>
            </Space>
          </Space>
        </div>
      </Card>
    </div>
  )
}

export default CartPage

