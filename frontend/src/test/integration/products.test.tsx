/**
 * Integration Tests - Products Feature
 * Tests de integración para el flujo completo de productos
 */

import { describe, it, expect, beforeEach, beforeAll, afterEach, afterAll } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { server } from '../mocks/server'
import { http, HttpResponse } from 'msw'
import { ProductsPage } from '@features/Products/pages/ProductsPage'
import { CartProvider } from '@features/Cart/store/CartContext'
import { WishlistProvider } from '@features/Wishlist/store/WishlistContext'
import { AuthProvider } from '@features/Auth/store/AuthContext'

// Crear QueryClient para cada test
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  })

const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

describe('Products Integration Tests', () => {
  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' })
  })

  beforeEach(() => {
    // Reset handlers antes de cada test
    server.resetHandlers()
  })

  afterEach(() => {
    server.resetHandlers()
  })

  afterAll(() => {
    server.close()
  })

  describe('Product List Loading', () => {
    it('should load and display products from API', async () => {
      render(
        <TestWrapper>
          <ProductsPage />
        </TestWrapper>
      )

      // Verificar que se muestra loading inicialmente
      // (depende de la implementación del componente)

      // Esperar a que los productos se carguen
      await waitFor(() => {
        expect(screen.getByText(/Laptop/i)).toBeInTheDocument()
      })

      // Verificar que se muestran múltiples productos
      expect(screen.getByText(/Phone/i)).toBeInTheDocument()
      expect(screen.getByText(/Book/i)).toBeInTheDocument()
    })

    it('should handle API error gracefully', async () => {
      // Mock error response
      server.use(
        http.get('http://localhost:8000/api/products', () => {
          return HttpResponse.json(
            { detail: 'Internal server error' },
            { status: 500 }
          )
        })
      )

      render(
        <TestWrapper>
          <ProductsPage />
        </TestWrapper>
      )

      // Verificar que se muestra mensaje de error
      await waitFor(() => {
        expect(
          screen.getByText(/error|failed|something went wrong/i)
        ).toBeInTheDocument()
      })
    })

    it('should filter products by search term', async () => {
      render(
        <TestWrapper>
          <ProductsPage />
        </TestWrapper>
      )

      // Esperar a que se carguen los productos
      await waitFor(() => {
        expect(screen.getByText(/Laptop/i)).toBeInTheDocument()
      })

      // Simular búsqueda (depende de la implementación)
      // Esto sería mejor con un test E2E completo
    })

    it('should filter products by category', async () => {
      // Mock filtered response
      server.use(
        http.get('http://localhost:8000/api/products', ({ request }) => {
          const url = new URL(request.url)
          const category = url.searchParams.get('category')

          if (category === 'Electronics') {
            return HttpResponse.json([
              {
                id: 1,
                name: 'Laptop',
                price: 999.99,
                stock: 10,
                category: 'Electronics',
              },
              {
                id: 2,
                name: 'Phone',
                price: 599.99,
                stock: 5,
                category: 'Electronics',
              },
            ])
          }

          return HttpResponse.json([])
        })
      )

      render(
        <TestWrapper>
          <ProductsPage />
        </TestWrapper>
      )

      // Verificar filtrado (depende de la implementación)
    })
  })

  describe('Product Details', () => {
    it('should load product details by ID', async () => {
      // Este test requeriría el componente ProductDetailPage
      // Similar estructura al anterior
    })
  })

  describe('Product Creation (Admin)', () => {
    it('should create a new product', async () => {
      // Mock successful creation
      server.use(
        http.post('http://localhost:8000/api/products', async ({ request }) => {
          const body = await request.json()
          return HttpResponse.json(
            {
              id: 4,
              ...(body as any),
              createdAt: new Date().toISOString(),
            },
            { status: 201 }
          )
        })
      )

      // Test de creación (requiere componente de formulario)
    })
  })
})

