# Testing Guide

Guía completa para ejecutar y entender los tests del proyecto.

## 🧪 Framework de Testing

El proyecto usa **Vitest** como framework de testing, que es rápido y compatible con Vite.

## 📦 Instalación

Las dependencias de testing ya están incluidas en `package.json`:

```bash
pnpm install
```

## 🚀 Comandos Disponibles

```bash
# Ejecutar todos los tests
pnpm test

# Ejecutar tests en modo watch (re-ejecuta al cambiar archivos)
pnpm test --watch

# Ejecutar tests con UI interactiva
pnpm test:ui

# Ejecutar tests con reporte de cobertura
pnpm test:coverage

# Ejecutar tests específicos
pnpm test productHelpers

# Ejecutar tests en modo verbose
pnpm test --reporter=verbose
```

## 📁 Estructura de Tests

```
frontend/src/
├── features/
│   └── Products/
│       └── utils/
│           └── __tests__/
│               └── productHelpers.test.ts  # Tests de helpers
└── test/
    └── setup.ts  # Configuración global de tests
```

## ✍️ Escribir Tests

### Estructura Básica

```typescript
import { describe, it, expect } from 'vitest'
import { functionToTest } from '../functionToTest'

describe('functionToTest', () => {
  describe('Normal use cases', () => {
    it('should work correctly', () => {
      expect(functionToTest(input)).toBe(expectedOutput)
    })
  })

  describe('Edge cases', () => {
    it('should handle edge case', () => {
      // Test edge case
    })
  })
})
```

### Mejores Prácticas

1. **Organiza tests por categorías**: Normal, Edge cases, Type validation, Performance
2. **Usa nombres descriptivos**: El nombre del test debe explicar qué prueba
3. **Un test, una aserción**: Cada test debe verificar una cosa específica
4. **Tests independientes**: Los tests no deben depender unos de otros
5. **Mock datos de prueba**: Usa datos consistentes y reutilizables

## 📊 Cobertura de Código

Para ver el reporte de cobertura:

```bash
pnpm test:coverage
```

Esto generará un reporte HTML en `coverage/` que puedes abrir en el navegador.

## 🎯 Categorías de Tests

### 1. Casos Normales
Prueban la funcionalidad estándar de las funciones.

```typescript
it('should format price correctly', () => {
  expect(formatPrice(99.99)).toBe('$99.99')
})
```

### 2. Casos Extremos (Edge Cases)
Prueban límites y casos especiales.

```typescript
it('should handle empty array', () => {
  expect(sortProducts([], 'name', 'asc')).toEqual([])
})
```

### 3. Manejo de Errores
Verifican que los errores se manejen correctamente.

```typescript
it('should throw error for invalid input', () => {
  expect(() => formatPrice(null as any)).toThrow()
})
```

### 4. Validación de Tipos
Aseguran que los tipos se validen correctamente.

```typescript
it('should reject invalid types', () => {
  // @ts-expect-error - Testing invalid input
  expect(() => validateProductData({ price: 'invalid' })).toBe(false)
})
```

### 5. Performance
Verifican que las funciones sean eficientes con grandes datasets.

```typescript
it('should handle 1000 products efficiently', () => {
  const start = performance.now()
  const result = sortProducts(largeArray, 'price', 'asc')
  const end = performance.now()
  
  expect(end - start).toBeLessThan(100)
})
```

## 🔧 Configuración

La configuración de tests está en:

- `vite.config.ts` - Configuración de Vitest
- `src/test/setup.ts` - Setup global (mocks, etc.)

## 📝 Ejemplos Completos

Ver `src/features/Products/utils/__tests__/productHelpers.test.ts` para ejemplos completos de tests bien estructurados.

## 🐛 Debugging Tests

### Ejecutar un test específico

```bash
pnpm test -t "test name"
```

### Modo debug

```bash
# Con breakpoints en VS Code
# Usa la extensión "JavaScript Debugger"
# O ejecuta con --inspect-brk
node --inspect-brk node_modules/.bin/vitest
```

## ✅ Checklist de Testing

- [ ] Todos los tests pasan
- [ ] Cobertura > 80% (idealmente > 95%)
- [ ] Tests de performance cumplen objetivos
- [ ] Edge cases cubiertos
- [ ] Validación de tipos completa
- [ ] Tests son rápidos (< 1 minuto total)
- [ ] Tests son independientes
- [ ] Nombres de tests son descriptivos

## 📚 Recursos

- [Vitest Docs](https://vitest.dev/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Jest DOM Matchers](https://github.com/testing-library/jest-dom)

