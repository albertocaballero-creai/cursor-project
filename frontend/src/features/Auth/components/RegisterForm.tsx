/**
 * Register Form Component
 */

import React, { useState } from 'react'
import { Form, Input, Button, Card, Typography } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'
import { useAuth } from '../store/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import type { RegisterRequest } from '@shared/types'

const { Title } = Typography

export const RegisterForm: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form] = Form.useForm()

  const onFinish = async (values: RegisterRequest & { confirmPassword: string }) => {
    try {
      setLoading(true)
      await register({
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
      })
      // Redirect to home after successful registration
      navigate('/')
    } catch (error) {
      // Error is handled in AuthContext
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card style={{ maxWidth: 400, margin: '50px auto' }}>
      <Title level={2} style={{ textAlign: 'center', marginBottom: 30 }}>
        Sign Up
      </Title>

      <Form
        form={form}
        name="register"
        onFinish={onFinish}
        layout="vertical"
        size="large"
        autoComplete="off"
      >
        <Form.Item
          name="firstName"
          rules={[
            { required: true, message: 'Please input your first name!' },
            { min: 2, message: 'First name must be at least 2 characters!' },
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="First Name"
          />
        </Form.Item>

        <Form.Item
          name="lastName"
          rules={[
            { required: true, message: 'Please input your last name!' },
            { min: 2, message: 'Last name must be at least 2 characters!' },
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Last Name"
          />
        </Form.Item>

        <Form.Item
          name="email"
          rules={[
            { required: true, message: 'Please input your email!' },
            { type: 'email', message: 'Please enter a valid email!' },
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="Email"
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[
            { required: true, message: 'Please input your password!' },
            { min: 8, message: 'Password must be at least 8 characters!' },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Password"
          />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          dependencies={['password']}
          rules={[
            { required: true, message: 'Please confirm your password!' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve()
                }
                return Promise.reject(new Error('Passwords do not match!'))
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Confirm Password"
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            block
            loading={loading}
          >
            Sign Up
          </Button>
        </Form.Item>

        <div style={{ textAlign: 'center' }}>
          <span>Already have an account? </span>
          <Link to="/login">Sign in</Link>
        </div>
      </Form>
    </Card>
  )
}

export default RegisterForm

