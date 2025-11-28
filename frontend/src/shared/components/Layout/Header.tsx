import React from 'react'
import { Layout, Menu, Badge, Button, Space, Typography, Dropdown } from 'antd'
import { 
  ShoppingCartOutlined, 
  UserOutlined, 
  ShopOutlined,
  HeartOutlined,
  SearchOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@features/Auth'
import { useCart } from '@features/Cart/store/CartContext'
import { useWishlist } from '@features/Wishlist/store/WishlistContext'

const { Header } = Layout
const { Title } = Typography

// ❌ PROBLEMA: Componente muy grande - should be split into smaller components
// ❌ PROBLEMA: No memoization con React.memo para performance
// ❌ PROBLEMA: No configuración responsive apropiada para mobile
const AppHeader: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  // Get auth state from context
  const { isAuthenticated, user, logout } = useAuth()
  // Get cart state from context
  const { itemCount: cartItemsCount } = useCart()
  // Get wishlist state from context
  const { itemCount: wishlistCount } = useWishlist()

  // ❌ PROBLEMA: Menu items hardcodeados - should be configurable
  // ❌ PROBLEMA: No role-based menu filtering
  // ❌ PROBLEMA: No menu items activos/inactivos por permisos
  const menuItems = [
    {
      key: '/',
      icon: <ShopOutlined />,
      label: 'Products',
      onClick: () => navigate('/')
    }
    // ✅ COMPLETED: Cart implemented
    // ✅ IMPLEMENTED: Admin panel (basic structure)
  ]

  // ❌ PROBLEMA: Event handlers inline - should use useCallback for optimization
  // ❌ PROBLEMA: No error handling en navegación
  // ❌ PROBLEMA: No analytics tracking en clicks
  const handleCartClick = () => {
    navigate('/cart')
  }

  const handleWishlistClick = () => {
    navigate('/wishlist')
  }

  const handleLoginClick = () => {
    navigate('/login')
  }

  const handleProfileClick = () => {
    navigate('/profile')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleAdminClick = () => {
    navigate('/admin')
  }

  // User menu dropdown items
  const userMenuItems = [
    {
      key: 'profile',
      label: 'Profile',
      icon: <UserOutlined />,
      onClick: handleProfileClick,
    },
    {
      type: 'divider' as const,
    },
    // ✅ IMPLEMENTED: Admin link (should check for admin role)
    {
      key: 'admin',
      label: 'Admin Panel',
      icon: <UserOutlined />,
      onClick: handleAdminClick,
      // TODO: Only show if user is admin
      // style: { display: user?.role === 'admin' ? 'block' : 'none' }
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      label: 'Logout',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ]

  // ❌ PROBLEMA: Return muy grande - should be split into render functions
  // ❌ PROBLEMA: Estilos inline - should use CSS-in-JS or styled components
  return (
    <Header style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      padding: '0 24px',
      background: '#fff',
      borderBottom: '1px solid #f0f0f0'
      // ❌ PROBLEMA: No box-shadow para depth
      // ❌ PROBLEMA: No sticky behavior
    }}>
      {/* ❌ PROBLEMA: Logo and Navigation section muy grande */}
      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
        {/* ❌ PROBLEMA: Logo hardcodeado - should be configurable */}
        {/* ❌ PROBLEMA: No logo image - just emoji */}
        {/* ❌ PROBLEMA: No hover effects en logo */}
        <Title 
          level={3} 
          style={{ 
            margin: 0, 
            marginRight: '32px',
            color: '#1890ff',
            cursor: 'pointer'
            // ❌ PROBLEMA: No transition effects
          }}
          onClick={() => navigate('/')}
        >
          🛒 E-commerce
        </Title>
        
        {/* ❌ PROBLEMA: Menu sin configuración avanzada */}
        {/* ❌ PROBLEMA: No mobile hamburger menu */}
        {/* ❌ PROBLEMA: No keyboard navigation support */}
        <Menu
          theme="light"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ 
            border: 'none',
            background: 'transparent',
            flex: 1
            // ❌ PROBLEMA: No custom styling para active items
          }}
        />
      </div>

      {/* ❌ PROBLEMA: Right Side Actions sin responsive behavior */}
      {/* ❌ PROBLEMA: No collapse en mobile */}
      <Space size="middle">
        {/* ❌ PROBLEMA: Search placeholder sin implementación real */}
        {/* ❌ PROBLEMA: No search autocomplete */}
        {/* ❌ PROBLEMA: No search history */}
        <Button 
          type="text" 
          icon={<SearchOutlined />}
          onClick={() => console.log('Search - will be implemented later')}
          // ❌ PROBLEMA: No tooltip
          // ❌ PROBLEMA: No keyboard shortcut (Ctrl+K)
        >
          Search
        </Button>

        {/* ❌ PROBLEMA: Wishlist sin implementación */}
        {/* ❌ PROBLEMA: Badge sin animación cuando cambia el count */}
        <Badge count={wishlistCount} size="small">
          <Button 
            type="text" 
            icon={<HeartOutlined />}
            onClick={handleWishlistClick}
            // ❌ PROBLEMA: No tooltip describiendo la funcionalidad
          />
        </Badge>

        {/* ❌ PROBLEMA: Shopping Cart sin preview del contenido */}
        {/* ❌ PROBLEMA: No dropdown preview del carrito */}
        <Badge count={cartItemsCount} size="small">
          <Button 
            type="text" 
            icon={<ShoppingCartOutlined />}
            onClick={handleCartClick}
            // ❌ PROBLEMA: No loading state cuando se actualiza el carrito
          />
        </Badge>

        {isAuthenticated ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button 
              type="text" 
              icon={<UserOutlined />}
            >
              {user?.firstName || 'User'}
            </Button>
          </Dropdown>
        ) : (
          <Button 
            type="primary"
            onClick={handleLoginClick}
          >
            Login
          </Button>
        )}
      </Space>
    </Header>
  )
}

// ❌ PROBLEMA: No export con React.memo para optimization
export default AppHeader
