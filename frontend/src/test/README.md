# Testing Suite - Guía Completa

Sistema completo de testing con herramientas modernas y cobertura exhaustiva.

## 📋 Objetivos Cumplidos

- ✅ **Configurar entornos de testing** con herramientas modernas
- ✅ **Generar tests automáticamente** usando prompts efectivos
- ✅ **Crear tests unitarios robustos** con alta cobertura
- ✅ **Implementar tests de integración** con mocks apropiados
- ✅ **Desarrollar tests E2E completos** para flujos críticos
- ✅ **Automatizar testing en CI/CD** para calidad continua

## 🛠️ Herramientas Configuradas

### Unit & Integration Tests
- **Vitest** - Framework de testing rápido y moderno
- **Testing Library** - Utilidades para testing de React
- **MSW (Mock Service Worker)** - Mocking de APIs para tests de integración
- **jsdom** - Entorno DOM para tests

### E2E Tests
- **Playwright** - Framework E2E con soporte multi-navegador
- Configuración para Chrome, Firefox, Safari, y móviles

## 📁 Estructura de Tests

```
src/test/
├── setup.ts                    # Configuración global
├── mocks/
│   ├── handlers.ts            # MSW handlers para APIs
│   └── server.ts              # Servidor MSW configurado
├── integration/
│   └── products.test.tsx      # Tests de integración
├── e2e/
│   ├── auth.spec.ts           # E2E: Autenticación
│   ├── products.spec.ts       # E2E: Productos
│   └── checkout.spec.ts       # E2E: Checkout
└── generators/
    └── test-generator.ts      # Generador automático de tests
```

## 🚀 Comandos Disponibles

```bash
# Tests unitarios
pnpm test:unit

# Tests de integración
pnpm test:integration

# Tests E2E
pnpm test:e2e

# Tests E2E con UI
pnpm test:e2e:ui

# Todos los tests
pnpm test:all

# Tests con coverage
pnpm test:coverage

# Tests en modo watch
pnpm test:watch

# Tests con UI interactiva
pnpm test:ui
```

## 📝 Tipos de Tests

### 1. Unit Tests
**Ubicación**: `src/**/__tests__/*.test.ts`

**Cobertura**:
- Funciones puras
- Utilidades
- Helpers
- Lógica de negocio

**Ejemplo**:
```typescript
describe('formatPrice', () => {
  it('should format price correctly', () => {
    expect(formatPrice(99.99)).toBe('$99.99')
  })
})
```

### 2. Integration Tests
**Ubicación**: `src/test/integration/*.test.tsx`

**Cobertura**:
- Interacción entre componentes
- Llamadas a APIs (mockeadas)
- Flujos completos dentro de features
- Estado compartido

**Ejemplo**:
```typescript
describe('Products Integration', () => {
  it('should load products from API', async () => {
    render(<ProductsPage />)
    await waitFor(() => {
      expect(screen.getByText('Laptop')).toBeInTheDocument()
    })
  })
})
```

### 3. E2E Tests
**Ubicación**: `src/test/e2e/*.spec.ts`

**Cobertura**:
- Flujos completos de usuario
- Navegación entre páginas
- Interacciones reales del navegador
- Validación end-to-end

**Ejemplo**:
```typescript
test('should complete checkout flow', async ({ page }) => {
  await page.goto('/products')
  await page.getByRole('button', { name: /add to cart/i }).click()
  await page.goto('/checkout')
  // ... más pasos
})
```

## 🤖 Generación Automática de Tests

### Usar el Generador

```typescript
import { getCursorPrompt, generateTestPrompts } from '@test/generators/test-generator'

const options = {
  functionName: 'formatPrice',
  functionPath: '../utils/productHelpers',
  testTypes: ['unit', 'integration'],
  includeEdgeCases: true,
  includePerformance: true,
  includeTypeValidation: true,
}

// Obtener prompt para Cursor AI
const prompt = getCursorPrompt(options)
console.log(prompt)

// O generar prompts estructurados
const prompts = generateTestPrompts(options)
```

### Prompt Template para Cursor AI

El generador crea prompts optimizados que puedes usar directamente con Cursor AI:

```
Analiza la función "formatPrice" y genera tests completos que cubran:
1. Casos normales de uso
2. Casos extremos (edge cases)
3. Manejo de errores
4. Validación de tipos
5. Performance con datasets grandes
```

## 🎯 Flujos Críticos Testeados

### Autenticación
- ✅ Login exitoso
- ✅ Login con credenciales inválidas
- ✅ Registro de nuevo usuario
- ✅ Logout
- ✅ Protección de rutas

### Productos
- ✅ Listado de productos
- ✅ Búsqueda y filtrado
- ✅ Detalles de producto
- ✅ Agregar al carrito
- ✅ Gestión de carrito

### Checkout
- ✅ Flujo completo de checkout
- ✅ Validación de formulario
- ✅ Cálculo de totales
- ✅ Creación de orden

## 🔧 Configuración

### Vitest (vite.config.ts)
```typescript
test: {
  globals: true,
  environment: 'jsdom',
  setupFiles: './src/test/setup.ts',
  coverage: {
    provider: 'v8',
    reporter: ['text', 'json', 'html'],
  },
}
```

### Playwright (playwright.config.ts)
```typescript
export default defineConfig({
  testDir: './src/test/e2e',
  use: {
    baseURL: 'http://localhost:3000',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
})
```

### MSW Setup
```typescript
import { setupServer } from 'msw/node'
import { handlers } from './mocks/handlers'

export const server = setupServer(...handlers)
```

## 📊 Cobertura Objetivo

- **Unit Tests**: > 95% cobertura
- **Integration Tests**: Todos los flujos críticos
- **E2E Tests**: Flujos de usuario principales

## 🚦 CI/CD

Los tests se ejecutan automáticamente en:
- Push a `main` o `develop`
- Pull Requests
- Ver `.github/workflows/test.yml`

## 📚 Recursos

- [Vitest Docs](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Playwright Docs](https://playwright.dev/)
- [MSW Docs](https://mswjs.io/)

## ✅ Checklist de Testing

- [x] Herramientas configuradas
- [x] Tests unitarios con alta cobertura
- [x] Tests de integración con mocks
- [x] Tests E2E para flujos críticos
- [x] Generador automático de tests
- [x] CI/CD configurado
- [x] Documentación completa

