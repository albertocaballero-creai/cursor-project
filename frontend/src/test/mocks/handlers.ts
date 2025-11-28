/**
 * MSW Request Handlers
 * Mock Service Worker handlers para tests de integración
 */

import { http, HttpResponse } from 'msw'
import type { Product, User } from '@shared/types'

const API_BASE_URL = 'http://localhost:8000'

// Mock data
const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Laptop',
    price: 999.99,
    stock: 10,
    category: 'Electronics',
    description: 'A powerful laptop',
    image: 'https://example.com/laptop.jpg',
    isActive: true,
    rating: 4.5,
    tags: ['popular', 'new'],
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    name: 'Phone',
    price: 599.99,
    stock: 5,
    category: 'Electronics',
    description: 'A smartphone',
    image: 'https://example.com/phone.jpg',
    isActive: true,
    rating: 4.0,
    tags: ['popular'],
    createdAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 3,
    name: 'Book',
    price: 19.99,
    stock: 100,
    category: 'Books',
    description: 'A great book',
    image: 'https://example.com/book.jpg',
    isActive: true,
    rating: 5.0,
    tags: ['bestseller'],
    createdAt: '2024-01-03T00:00:00Z',
  },
]

const mockUser: User = {
  id: 1,
  email: 'test@example.com',
  username: 'testuser',
  role: 'customer',
}

/**
 * Handlers para API de productos
 */
export const productHandlers = [
  // GET /api/products - Listar productos
  http.get(`${API_BASE_URL}/api/products`, ({ request }) => {
    const url = new URL(request.url)
    const search = url.searchParams.get('search')
    const category = url.searchParams.get('category')
    const minPrice = url.searchParams.get('min_price')
    const maxPrice = url.searchParams.get('max_price')
    const limit = parseInt(url.searchParams.get('limit') || '20')
    const offset = parseInt(url.searchParams.get('offset') || '0')

    let filtered = [...mockProducts]

    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description?.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (category) {
      filtered = filtered.filter((p) => p.category === category)
    }

    if (minPrice) {
      filtered = filtered.filter((p) => p.price >= parseFloat(minPrice))
    }

    if (maxPrice) {
      filtered = filtered.filter((p) => p.price <= parseFloat(maxPrice))
    }

    const paginated = filtered.slice(offset, offset + limit)

    return HttpResponse.json(paginated, {
      headers: {
        'X-Total-Count': filtered.length.toString(),
      },
    })
  }),

  // GET /api/products/:id - Obtener producto por ID
  http.get(`${API_BASE_URL}/api/products/:id`, ({ params }) => {
    const id = parseInt(params.id as string)
    const product = mockProducts.find((p) => p.id === id)

    if (!product) {
      return HttpResponse.json(
        { detail: 'Product not found' },
        { status: 404 }
      )
    }

    return HttpResponse.json(product)
  }),

  // POST /api/products - Crear producto
  http.post(`${API_BASE_URL}/api/products`, async ({ request }) => {
    const body = await request.json()
    const newProduct: Product = {
      id: mockProducts.length + 1,
      ...(body as Partial<Product>),
      createdAt: new Date().toISOString(),
    }
    mockProducts.push(newProduct)
    return HttpResponse.json(newProduct, { status: 201 })
  }),

  // PUT /api/products/:id - Actualizar producto
  http.put(`${API_BASE_URL}/api/products/:id`, async ({ params, request }) => {
    const id = parseInt(params.id as string)
    const productIndex = mockProducts.findIndex((p) => p.id === id)

    if (productIndex === -1) {
      return HttpResponse.json(
        { detail: 'Product not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    mockProducts[productIndex] = {
      ...mockProducts[productIndex],
      ...(body as Partial<Product>),
      updatedAt: new Date().toISOString(),
    }

    return HttpResponse.json(mockProducts[productIndex])
  }),

  // DELETE /api/products/:id - Eliminar producto
  http.delete(`${API_BASE_URL}/api/products/:id`, ({ params }) => {
    const id = parseInt(params.id as string)
    const productIndex = mockProducts.findIndex((p) => p.id === id)

    if (productIndex === -1) {
      return HttpResponse.json(
        { detail: 'Product not found' },
        { status: 404 }
      )
    }

    mockProducts.splice(productIndex, 1)
    return HttpResponse.json({ message: 'Product deleted' }, { status: 200 })
  }),
]

/**
 * Handlers para API de autenticación
 */
export const authHandlers = [
  // POST /api/auth/register - Registrar usuario
  http.post(`${API_BASE_URL}/api/auth/register`, async ({ request }) => {
    const body = await request.json() as { email: string; password: string; username: string }
    
    // Simular validación
    if (!body.email || !body.password || !body.username) {
      return HttpResponse.json(
        { detail: 'Missing required fields' },
        { status: 400 }
      )
    }

    return HttpResponse.json(
      {
        access_token: 'mock-access-token',
        token_type: 'bearer',
        user: {
          ...mockUser,
          email: body.email,
          username: body.username,
        },
      },
      { status: 201 }
    )
  }),

  // POST /api/auth/login - Iniciar sesión
  http.post(`${API_BASE_URL}/api/auth/login`, async ({ request }) => {
    const body = await request.json() as { email: string; password: string }

    // Simular credenciales válidas
    if (body.email === 'test@example.com' && body.password === 'password123') {
      return HttpResponse.json({
        access_token: 'mock-access-token',
        token_type: 'bearer',
        user: mockUser,
      })
    }

    return HttpResponse.json(
      { detail: 'Invalid credentials' },
      { status: 401 }
    )
  }),

  // GET /api/auth/me - Obtener usuario actual
  http.get(`${API_BASE_URL}/api/auth/me`, ({ request }) => {
    const authHeader = request.headers.get('Authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { detail: 'Not authenticated' },
        { status: 401 }
      )
    }

    return HttpResponse.json(mockUser)
  }),
]

/**
 * Handlers combinados para todos los endpoints
 */
export const handlers = [...productHandlers, ...authHandlers]

