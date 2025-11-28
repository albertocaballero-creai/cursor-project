import React, { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout, Spin } from 'antd'
import AppHeader from '@shared/components/Layout/Header'
import { ErrorBoundary } from '@shared/components/ErrorBoundary'
import NotFoundPage from '@shared/pages/NotFoundPage'
import { AuthProvider, ProtectedRoute } from '@features/Auth'
import { AdminProtectedRoute } from '@features/Admin'
import { CartProvider } from '@features/Cart/store/CartContext'
import { WishlistProvider } from '@features/Wishlist/store/WishlistContext'

const { Content, Footer } = Layout

// Lazy load pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage'))
const ProductsPage = lazy(() => import('@features/Products/pages/ProductsPage'))
const ProductDetailPage = lazy(() => import('@features/Products/pages/ProductDetailPage'))
const LoginPage = lazy(() => import('@features/Auth/pages/LoginPage'))
const RegisterPage = lazy(() => import('@features/Auth/pages/RegisterPage'))
const CartPage = lazy(() => import('@features/Cart/pages/CartPage'))
const CheckoutPage = lazy(() => import('@features/Orders/pages/CheckoutPage'))
const WishlistPage = lazy(() => import('@features/Wishlist/pages/WishlistPage'))
const AdminDashboard = lazy(() => import('@features/Admin/pages/AdminDashboard'))
const AdminProductsPage = lazy(() => import('@features/Admin/pages/AdminProductsPage'))

// Loading fallback component - Fixed: Spin tip only works in nest/fullscreen pattern
const LoadingFallback = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
    <Spin size="large">
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <div>Loading...</div>
      </div>
    </Spin>
  </div>
)

const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Layout style={{ minHeight: '100vh' }}>
          <AppHeader />
          
          <Content style={{ padding: '24px 50px' }}>
            <ErrorBoundary>
              <Suspense fallback={<LoadingFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:id" element={<ProductDetailPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute>
                        <CheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  {/* ✅ IMPLEMENTED: Admin routes */}
                  <Route
                    path="/admin"
                    element={
                      <AdminProtectedRoute>
                        <AdminDashboard />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/products"
                    element={
                      <AdminProtectedRoute>
                        <AdminProductsPage />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </Content>
          
          <Footer style={{ textAlign: 'center', background: '#f0f2f5' }}>
            E-commerce Evolution ©2024 - Learning Project
          </Footer>
        </Layout>
      </Router>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
