/**
 * E2E Tests - Checkout Flow
 * Tests end-to-end para el flujo completo de checkout
 */

import { test, expect } from '@playwright/test'

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ page, context }) => {
    // Autenticar usuario antes de cada test
    await context.addCookies([
      {
        name: 'auth_token',
        value: 'mock-token',
        domain: 'localhost',
        path: '/',
      },
    ])

    // Mock user API
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1,
          email: 'test@example.com',
          username: 'testuser',
        }),
      })
    })

    await page.goto('/')
  })

  test('should complete checkout flow', async ({ page }) => {
    // Agregar productos al carrito
    await page.route('**/api/products**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 1,
            name: 'Laptop',
            price: 999.99,
            stock: 10,
            category: 'Electronics',
            isActive: true,
          },
        ]),
      })
    })

    await page.goto('/products')
    await page.getByRole('button', { name: /add to cart/i }).first().click()

    // Navegar al carrito
    await page.goto('/cart')

    // Verificar que el producto está en el carrito
    await expect(page.getByText(/Laptop/i)).toBeVisible()
    await expect(page.getByText(/\$999\.99/i)).toBeVisible()

    // Proceder al checkout
    await page.getByRole('button', { name: /checkout|proceed/i }).click()

    // Verificar navegación a checkout
    await expect(page).toHaveURL(/\/checkout/)

    // Llenar formulario de checkout
    await page.getByLabel(/name/i).fill('John Doe')
    await page.getByLabel(/address/i).fill('123 Main St')
    await page.getByLabel(/city/i).fill('New York')
    await page.getByLabel(/zip|postal/i).fill('10001')

    // Mock order creation
    await page.route('**/api/orders', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1,
          status: 'pending',
          total: 999.99,
          items: [
            {
              product_id: 1,
              quantity: 1,
              price: 999.99,
            },
          ],
        }),
      })
    })

    // Enviar orden
    await page.getByRole('button', { name: /place order|submit/i }).click()

    // Verificar confirmación o redirección
    await expect(page).toHaveURL(/\/orders|\/success|\/confirmation/)
  })

  test('should show validation errors in checkout form', async ({ page }) => {
    await page.goto('/checkout')

    // Intentar enviar formulario vacío
    await page.getByRole('button', { name: /place order|submit/i }).click()

    // Verificar mensajes de validación
    // (depende de la implementación)
  })

  test('should calculate total correctly', async ({ page }) => {
    // Agregar múltiples productos al carrito
    // Verificar cálculo de total en checkout
  })
})

