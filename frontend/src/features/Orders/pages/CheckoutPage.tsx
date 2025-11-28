/**
 * Checkout Page
 * Handles order placement and payment simulation
 */

import React, { useState } from 'react'
import { Card, Form, Input, Button, Typography, Space, Divider, message, Radio } from 'antd'
import { CreditCardOutlined, ShoppingOutlined } from '@ant-design/icons'
import { useCart } from '@features/Cart/store/CartContext'
import { useAuth } from '@features/Auth'
import { useNavigate } from 'react-router-dom'
import { formatPrice } from '@features/Products/utils/productHelpers'

const { Title, Text } = Typography

export const CheckoutPage: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const { items, total, clearCart } = useCart()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [form] = Form.useForm()

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      message.warning('Please login to proceed with checkout')
      navigate('/login', { state: { from: '/checkout' } })
    }
  }, [isAuthenticated, navigate])

  const onFinish = async (values: any) => {
    if (!isAuthenticated) {
      message.error('Please login to complete your order')
      return
    }

    try {
      setLoading(true)

      // Calculate order totals
      const subtotal = total
      const taxAmount = subtotal * 0.1 // 10% tax
      const shippingAmount = subtotal > 100 ? 0 : 10 // Free shipping over $100
      const totalAmount = subtotal + taxAmount + shippingAmount

      // Simulate order creation (in real app, this would call the backend)
      await new Promise((resolve) => setTimeout(resolve, 1500)) // Simulate API call

      // Create order object
      const order = {
        userId: user!.id,
        items: items.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          unitPrice: item.product.price,
        })),
        subtotal,
        taxAmount,
        shippingAmount,
        totalAmount,
        status: 'pending' as const,
        shippingAddress: values.address,
        paymentMethod: values.paymentMethod,
      }

      console.log('Order created:', order)

      // Clear cart
      clearCart()

      message.success('Order placed successfully!')
      navigate('/orders')
    } catch (error) {
      message.error('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated || items.length === 0) {
    return null // Will redirect
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Title level={2}>Checkout</Title>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Order Summary */}
        <Card title="Order Summary">
          {items.map((item) => (
            <div
              key={item.product.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid #f0f0f0',
              }}
            >
              <div>
                <Text strong>{item.product.name}</Text>
                <br />
                <Text type="secondary">
                  {item.quantity} × {formatPrice(item.product.price)}
                </Text>
              </div>
              <Text>{formatPrice(item.product.price * item.quantity)}</Text>
            </div>
          ))}

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text>Subtotal:</Text>
            <Text>{formatPrice(total)}</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text>Tax (10%):</Text>
            <Text>{formatPrice(total * 0.1)}</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text>Shipping:</Text>
            <Text>{total > 100 ? 'Free' : formatPrice(10)}</Text>
          </div>
          <Divider />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
            <Text strong>Total:</Text>
            <Title level={4} style={{ margin: 0 }}>
              {formatPrice(total + total * 0.1 + (total > 100 ? 0 : 10))}
            </Title>
          </div>
        </Card>

        {/* Checkout Form */}
        <Card title="Shipping & Payment">
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            initialValues={{
              email: user?.email,
              paymentMethod: 'card',
            }}
          >
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Please input your email!' },
                { type: 'email', message: 'Please enter a valid email!' },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="address"
              label="Shipping Address"
              rules={[{ required: true, message: 'Please input your shipping address!' }]}
            >
              <Input.TextArea rows={3} placeholder="Street address, City, State, ZIP" />
            </Form.Item>

            <Form.Item
              name="paymentMethod"
              label="Payment Method"
              rules={[{ required: true, message: 'Please select a payment method!' }]}
            >
              <Radio.Group>
                <Radio value="card">
                  <CreditCardOutlined /> Credit Card
                </Radio>
                <Radio value="paypal">PayPal</Radio>
                <Radio value="cash">Cash on Delivery</Radio>
              </Radio.Group>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
                icon={<ShoppingOutlined />}
              >
                Place Order
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Space>
    </div>
  )
}

export default CheckoutPage

