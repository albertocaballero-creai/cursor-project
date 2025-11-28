# Product Helpers Test Suite

Suite completa de tests para las funciones utilitarias de productos.

## 📊 Cobertura de Tests

### Funciones Testeadas

| Función | Tests | Cobertura |
|---------|-------|-----------|
| `formatPrice` | 15+ | ✅ 100% |
| `formatProductName` | 12+ | ✅ 100% |
| `getProductImageUrl` | 10+ | ✅ 100% |
| `isProductInStock` | 8+ | ✅ 100% |
| `calculateDiscount` | 12+ | ✅ 100% |
| `validateProductData` | 15+ | ✅ 100% |
| `sortProducts` | 20+ | ✅ 100% |
| `filterProducts` | 25+ | ✅ 100% |
| `getProductRating` | 6+ | ✅ 100% |
| `getStockStatus` | 8+ | ✅ 100% |

**Total: 130+ tests**

## 🎯 Categorías de Tests

### 1. Casos Normales de Uso
- ✅ Funcionalidad básica de cada función
- ✅ Diferentes variantes y opciones
- ✅ Combinaciones de parámetros

### 2. Casos Extremos (Edge Cases)
- ✅ Valores límite (0, máximo, mínimo)
- ✅ Arrays vacíos
- ✅ Valores undefined/null
- ✅ Números muy grandes/pequeños
- ✅ Caracteres especiales y Unicode
- ✅ Cadenas vacías

### 3. Manejo de Errores
- ✅ Validación de tipos incorrectos
- ✅ Valores null/undefined
- ✅ NaN e Infinity
- ✅ Entradas inválidas

### 4. Validación de Tipos
- ✅ TypeScript type checking
- ✅ Runtime type validation
- ✅ Invalid input handling

### 5. Performance
- ✅ Tests con 1,000 productos (< 100ms)
- ✅ Tests con 10,000 productos (< 500ms)
- ✅ Validación de resultados correctos

## 🚀 Ejecutar Tests

```bash
# Ejecutar todos los tests
pnpm test

# Ejecutar solo estos tests
pnpm test productHelpers

# Ejecutar en modo watch
pnpm test --watch

# Ejecutar con UI
pnpm test:ui

# Ejecutar con coverage
pnpm test:coverage
```

## 📝 Ejemplos de Tests

### Test de Caso Normal
```typescript
it('should format price with default USD currency', () => {
  expect(formatPrice(99.99)).toBe('$99.99')
})
```

### Test de Edge Case
```typescript
it('should handle very large numbers', () => {
  expect(formatPrice(999999999.99)).toBe('$999,999,999.99')
})
```

### Test de Validación de Tipo
```typescript
it('should handle invalid input types', () => {
  // @ts-expect-error - Testing invalid input
  expect(() => formatPrice('99.99' as any)).toThrow()
})
```

### Test de Performance
```typescript
it('should handle 1000 products efficiently', () => {
  const largeProducts = Array.from({ length: 1000 }, ...)
  const start = performance.now()
  const sorted = sortProducts(largeProducts, 'price', 'asc')
  const end = performance.now()
  
  expect(end - start).toBeLessThan(100) // < 100ms
})
```

## 🔍 Estructura de Tests

Cada función tiene tests organizados en:
1. **Normal use cases** - Funcionalidad estándar
2. **Edge cases** - Casos límite y extremos
3. **Type validation** - Validación de tipos
4. **Performance** - Tests de rendimiento (donde aplica)

## ✅ Criterios de Éxito

- ✅ Todos los tests pasan
- ✅ Cobertura > 95%
- ✅ Tests de performance cumplen tiempos objetivos
- ✅ Validación de tipos completa
- ✅ Edge cases cubiertos

## 📚 Recursos

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Jest DOM Matchers](https://github.com/testing-library/jest-dom)

