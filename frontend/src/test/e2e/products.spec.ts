/**
 * E2E Tests - Products Flow
 * Tests end-to-end para el flujo completo de productos
 */

import { test, expect } from '@playwright/test'

test.describe('Products Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display products list on homepage', async ({ page }) => {
    // Mock products API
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
            description: 'A powerful laptop',
            image: 'https://example.com/laptop.jpg',
            isActive: true,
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
          },
        ]),
      })
    })

    // Verificar que los productos se muestran
    await expect(page.getByText(/Laptop/i)).toBeVisible()
    await expect(page.getByText(/Phone/i)).toBeVisible()
  })

  test('should navigate to product details', async ({ page }) => {
    // Mock products API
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
            description: 'A powerful laptop',
            image: 'https://example.com/laptop.jpg',
            isActive: true,
          },
        ]),
      })
    })

    await page.goto('/products')

    // Mock product details API
    await page.route('**/api/products/1', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1,
          name: 'Laptop',
          price: 999.99,
          stock: 10,
          category: 'Electronics',
          description: 'A powerful laptop with great features',
          image: 'https://example.com/laptop.jpg',
          isActive: true,
        }),
      })
    })

    // Click en el producto
    await page.getByText(/Laptop/i).click()

    // Verificar navegación a página de detalles
    await expect(page).toHaveURL(/\/products\/1/)

    // Verificar que se muestra la información del producto
    await expect(page.getByText(/Laptop/i)).toBeVisible()
    await expect(page.getByText(/\$999\.99/i)).toBeVisible()
    await expect(page.getByText(/powerful laptop/i)).toBeVisible()
  })

  test('should add product to cart', async ({ page, context }) => {
    // Mock products API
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

    // Click en "Add to Cart"
    await page.getByRole('button', { name: /add to cart/i }).first().click()

    // Verificar que el contador del carrito se actualiza
    // (depende de la implementación)
    // await expect(page.getByText(/1/)).toBeVisible()

    // Verificar que el producto está en localStorage o estado
    const cart = await page.evaluate(() => {
      return localStorage.getItem('cart')
    })
    expect(cart).toBeTruthy()
  })

  test('should filter products by category', async ({ page }) => {
    // Mock products API con filtro
    await page.route('**/api/products**', async (route) => {
      const url = new URL(route.request().url())
      const category = url.searchParams.get('category')

      const products = category === 'Electronics'
        ? [
            {
              id: 1,
              name: 'Laptop',
              price: 999.99,
              category: 'Electronics',
            },
            {
              id: 2,
              name: 'Phone',
              price: 599.99,
              category: 'Electronics',
            },
          ]
        : []

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(products),
      })
    })

    await page.goto('/products')

    // Seleccionar filtro de categoría
    await page.getByLabel(/category/i).selectOption('Electronics')

    // Verificar que solo se muestran productos de esa categoría
    await expect(page.getByText(/Laptop/i)).toBeVisible()
    await expect(page.getByText(/Phone/i)).toBeVisible()
  })

  test('should search products', async ({ page }) => {
    // Mock search API
    await page.route('**/api/products**', async (route) => {
      const url = new URL(route.request().url())
      const search = url.searchParams.get('search')

      const products = search === 'laptop'
        ? [
            {
              id: 1,
              name: 'Laptop',
              price: 999.99,
              category: 'Electronics',
            },
          ]
        : []

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(products),
      })
    })

    await page.goto('/products')

    // Escribir en el campo de búsqueda
    await page.getByPlaceholder(/search/i).fill('laptop')

    // Esperar a que se actualicen los resultados
    await expect(page.getByText(/Laptop/i)).toBeVisible()
  })
})

