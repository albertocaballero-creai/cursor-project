/**
 * Admin Dashboard Page
 * Main dashboard for administrators
 */

import React from 'react'
import { Card, Row, Col, Statistic, Typography, Space, Button } from 'antd'
import {
  ShoppingOutlined,
  UserOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const { Title } = Typography

/**
 * AdminDashboard Component
 * Basic admin dashboard with statistics and navigation
 */
export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate()

  // TODO: Fetch real statistics from backend
  const stats = {
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
  }

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Admin Dashboard</Title>
      
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Products"
              value={stats.totalProducts}
              prefix={<ShoppingOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Users"
              value={stats.totalUsers}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Orders"
              value={stats.totalOrders}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Revenue"
              value={stats.totalRevenue}
              prefix={<DollarOutlined />}
              precision={2}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="Quick Actions" style={{ minHeight: '200px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                type="primary"
                block
                onClick={() => navigate('/admin/products')}
              >
                Manage Products
              </Button>
              <Button
                block
                onClick={() => navigate('/admin/orders')}
              >
                Manage Orders
              </Button>
              <Button
                block
                onClick={() => navigate('/admin/users')}
              >
                Manage Users
              </Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Recent Activity" style={{ minHeight: '200px' }}>
            <p>Recent activity will be displayed here</p>
            {/* TODO: Implement recent activity feed */}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default AdminDashboard

