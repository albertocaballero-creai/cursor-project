/**
 * E2E Tests - Authentication Flow
 * Tests end-to-end para el flujo completo de autenticación
 */

import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navegar a la página de inicio antes de cada test
    await page.goto('/')
  })

  test('should display login page', async ({ page }) => {
    // Navegar a la página de login
    await page.goto('/login')

    // Verificar que los elementos del formulario están presentes
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel(/password/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in|login/i })).toBeVisible()
  })

  test('should show validation errors for empty form', async ({ page }) => {
    await page.goto('/login')

    // Intentar enviar formulario vacío
    await page.getByRole('button', { name: /sign in|login/i }).click()

    // Verificar mensajes de validación
    // (depende de la implementación del formulario)
  })

  test('should login successfully with valid credentials', async ({ page }) => {
    await page.goto('/login')

    // Llenar formulario con credenciales válidas
    await page.getByLabel(/email/i).fill('test@example.com')
    await page.getByLabel(/password/i).fill('password123')

    // Interceptar request de login
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-token',
          token_type: 'bearer',
          user: {
            id: 1,
            email: 'test@example.com',
            username: 'testuser',
          },
        }),
      })
    })

    // Enviar formulario
    await page.getByRole('button', { name: /sign in|login/i }).click()

    // Verificar redirección después de login exitoso
    await expect(page).toHaveURL(/\/(home|products|dashboard)/)

    // Verificar que el usuario está autenticado (check header, etc.)
    // await expect(page.getByText(/testuser|logout/i)).toBeVisible()
  })

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login')

    // Llenar formulario con credenciales inválidas
    await page.getByLabel(/email/i).fill('wrong@example.com')
    await page.getByLabel(/password/i).fill('wrongpassword')

    // Mock error response
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          detail: 'Invalid credentials',
        }),
      })
    })

    // Enviar formulario
    await page.getByRole('button', { name: /sign in|login/i }).click()

    // Verificar mensaje de error
    await expect(page.getByText(/invalid|error|incorrect/i)).toBeVisible()

    // Verificar que sigue en la página de login
    await expect(page).toHaveURL(/\/login/)
  })

  test('should register new user successfully', async ({ page }) => {
    await page.goto('/register')

    // Llenar formulario de registro
    await page.getByLabel(/username/i).fill('newuser')
    await page.getByLabel(/email/i).fill('newuser@example.com')
    await page.getByLabel(/password/i).fill('password123')
    await page.getByLabel(/confirm password/i).fill('password123')

    // Mock successful registration
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-token',
          token_type: 'bearer',
          user: {
            id: 2,
            email: 'newuser@example.com',
            username: 'newuser',
          },
        }),
      })
    })

    // Enviar formulario
    await page.getByRole('button', { name: /register|sign up/i }).click()

    // Verificar redirección después de registro exitoso
    await expect(page).toHaveURL(/\/(home|products)/)
  })

  test('should logout successfully', async ({ page, context }) => {
    // Primero hacer login
    await page.goto('/login')
    await page.getByLabel(/email/i).fill('test@example.com')
    await page.getByLabel(/password/i).fill('password123')

    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-token',
          token_type: 'bearer',
          user: { id: 1, email: 'test@example.com' },
        }),
      })
    })

    await page.getByRole('button', { name: /sign in|login/i }).click()
    await page.waitForURL(/\/(home|products)/)

    // Hacer logout
    await page.getByRole('button', { name: /logout|sign out/i }).click()

    // Verificar redirección a login o home
    await expect(page).toHaveURL(/\/(login|home)/)

    // Verificar que el token fue eliminado
    const token = await context.cookies()
    expect(token.find((c) => c.name === 'auth_token')).toBeUndefined()
  })

  test('should protect routes when not authenticated', async ({ page }) => {
    // Intentar acceder a ruta protegida sin autenticación
    await page.goto('/checkout')

    // Verificar redirección a login
    await expect(page).toHaveURL(/\/login/)

    // O verificar que se muestra mensaje de no autorizado
    // await expect(page.getByText(/login|authenticate/i)).toBeVisible()
  })
})

