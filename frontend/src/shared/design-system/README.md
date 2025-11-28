# Design System

Sistema de diseño completo para el proyecto, con componentes React optimizados, tokens de diseño y herramientas para analizar mockups.

## 📦 Estructura

```
design-system/
├── components/          # Componentes React optimizados
│   ├── Button.tsx
│   ├── Card.tsx
│   └── Input.tsx
├── tokens.ts           # Tokens de diseño centralizados
├── generator/          # Generador de componentes desde mockups
│   └── component-generator.tsx
├── examples/           # Ejemplos de uso
│   └── DesignSystemExample.tsx
└── index.ts           # Exports centralizados
```

## 🎨 Tokens de Diseño

### Colores

```typescript
import { designTokens } from '@shared/design-system'

// Paleta de colores
designTokens.colors.primary[500]  // Color primario
designTokens.colors.secondary[500] // Color secundario
designTokens.colors.semantic.success // Verde de éxito
designTokens.colors.semantic.error   // Rojo de error
```

### Tipografía

```typescript
// Tamaños de fuente
designTokens.typography.fontSizes.base  // 1rem
designTokens.typography.fontSizes.xl    // 1.25rem

// Pesos de fuente
designTokens.typography.fontWeights.bold // 700
designTokens.typography.fontWeights.medium // 500
```

### Espaciado

```typescript
designTokens.spacing[4]  // 1rem (16px)
designTokens.spacing[8]  // 2rem (32px)
```

## 🧩 Componentes

### Button

```tsx
import { Button } from '@shared/design-system'
import { ShoppingCart } from 'lucide-react'

<Button
  variant="primary"
  size="md"
  leftIcon={<ShoppingCart />}
  isLoading={false}
>
  Add to Cart
</Button>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
- `size`: 'sm' | 'md' | 'lg'
- `isLoading`: boolean
- `leftIcon`: ReactNode
- `rightIcon`: ReactNode
- `fullWidth`: boolean

### Card

```tsx
import { Card } from '@shared/design-system'

<Card variant="elevated" padding="lg" hoverable>
  <h3>Card Title</h3>
  <p>Card content</p>
</Card>
```

**Props:**
- `variant`: 'default' | 'elevated' | 'outlined' | 'flat'
- `padding`: 'none' | 'sm' | 'md' | 'lg'
- `hoverable`: boolean

### Input

```tsx
import { Input } from '@shared/design-system'
import { Mail, Lock } from 'lucide-react'

<Input
  label="Email"
  type="email"
  leftIcon={<Mail />}
  error="Invalid email"
  helperText="Enter your email address"
/>

<Input
  label="Password"
  type="password"
  leftIcon={<Lock />}
  showPasswordToggle
/>
```

**Props:**
- `label`: string
- `error`: string
- `success`: boolean
- `helperText`: string
- `leftIcon`: ReactNode
- `rightIcon`: ReactNode
- `showPasswordToggle`: boolean
- `size`: 'sm' | 'md' | 'lg'

## 🔄 Estados Interactivos

Todos los componentes incluyen estados interactivos con animaciones de Framer Motion:

- **Hover**: Efectos de escala y sombra
- **Active/Tap**: Feedback táctil
- **Focus**: Anillos de enfoque accesibles
- **Loading**: Estados de carga animados
- **Disabled**: Estados deshabilitados

## 📐 Análisis de Mockups

### Uso del Analizador

```typescript
import { analyzeMockup } from '@shared/utils/mockup-analyzer'

// Analizar un mockup (imagen, archivo, etc.)
const analysis = await analyzeMockup(mockupData)

// Extraer información
const { components, designTokens, layout } = analysis
```

### Generar Componentes desde Mockups

```typescript
import { generateComponent } from '@shared/design-system/generator/component-generator'

// Generar componente React desde metadata
const component = generateComponent(componentMeta, designTokens)
```

## 🎯 Patrones de Diseño

### 1. Jerarquía Visual

- **Tamaños de fuente**: Escala tipográfica clara
- **Espaciado**: Sistema de espaciado consistente
- **Colores**: Paleta con niveles de importancia

### 2. Consistencia

- Todos los componentes usan los mismos tokens
- Animaciones consistentes con Framer Motion
- Estados visuales claros y accesibles

### 3. Accesibilidad

- Navegación por teclado
- ARIA labels apropiados
- Contraste de colores WCAG AA
- Focus visible

### 4. Responsive

- Componentes adaptativos
- Breakpoints definidos
- Mobile-first approach

## 📝 Ejemplo Completo

Ver `examples/DesignSystemExample.tsx` para un ejemplo completo de todos los componentes y tokens.

```tsx
import { DesignSystemExample } from '@shared/design-system/examples/DesignSystemExample'

// Renderizar showcase completo
<DesignSystemExample />
```

## 🔧 Integración con Tailwind

Los tokens están sincronizados con la configuración de Tailwind en `tailwind.config.js`:

```javascript
// Usar en clases Tailwind
<div className="bg-primary-500 text-white p-4 rounded-lg">
  Content
</div>
```

## 🚀 Mejores Prácticas

1. **Usa los tokens**: Siempre usa `designTokens` en lugar de valores hardcodeados
2. **Componentes reutilizables**: Usa los componentes del design system
3. **Consistencia**: Mantén la consistencia visual usando las variantes definidas
4. **Accesibilidad**: Siempre incluye labels y ARIA attributes
5. **Performance**: Los componentes están optimizados con React.memo donde es necesario

## 📚 Recursos

- [Framer Motion Docs](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

