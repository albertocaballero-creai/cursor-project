/**
 * Test Generator
 * Sistema para generar tests automáticamente usando prompts efectivos
 */

export interface TestGenerationOptions {
  functionName: string
  functionPath: string
  testTypes: ('unit' | 'integration' | 'e2e')[]
  includeEdgeCases: boolean
  includePerformance: boolean
  includeTypeValidation: boolean
}

export interface TestPrompt {
  type: 'unit' | 'integration' | 'e2e'
  prompt: string
  examples: string[]
}

/**
 * Genera prompts efectivos para crear tests
 */
export function generateTestPrompts(options: TestGenerationOptions): TestPrompt[] {
  const prompts: TestPrompt[] = []

  if (options.testTypes.includes('unit')) {
    prompts.push(generateUnitTestPrompt(options))
  }

  if (options.testTypes.includes('integration')) {
    prompts.push(generateIntegrationTestPrompt(options))
  }

  if (options.testTypes.includes('e2e')) {
    prompts.push(generateE2ETestPrompt(options))
  }

  return prompts
}

/**
 * Genera prompt para tests unitarios
 */
function generateUnitTestPrompt(options: TestGenerationOptions): TestPrompt {
  const edgeCases = options.includeEdgeCases
    ? `
- Edge cases: valores límite, arrays vacíos, null/undefined, números muy grandes/pequeños
- Manejo de errores: tipos incorrectos, valores inválidos, excepciones esperadas`
    : ''

  const performance = options.includePerformance
    ? `
- Performance: tests con datasets grandes (1000+ items) verificando tiempos < 100ms`
    : ''

  const typeValidation = options.includeTypeValidation
    ? `
- Validación de tipos: usar @ts-expect-error para casos inválidos, verificar tipos en runtime`
    : ''

  return {
    type: 'unit',
    prompt: `Genera tests unitarios completos para la función "${options.functionName}" ubicada en "${options.functionPath}".

Requisitos:
- Casos normales: funcionalidad básica, diferentes variantes, combinaciones válidas
${edgeCases}${performance}${typeValidation}
- Usar Vitest con describe/it/expect
- Organizar tests en secciones: Normal use cases, Edge cases, Type validation, Performance
- Cada test debe ser independiente y tener nombre descriptivo
- Usar mocks cuando sea necesario
- Cobertura objetivo: > 95%`,
    examples: [
      `describe('${options.functionName}', () => {
  describe('Normal use cases', () => {
    it('should work correctly', () => {
      // Test básico
    })
  })
  
  describe('Edge cases', () => {
    it('should handle edge case', () => {
      // Test de caso límite
    })
  })
})`,
    ],
  }
}

/**
 * Genera prompt para tests de integración
 */
function generateIntegrationTestPrompt(options: TestGenerationOptions): TestPrompt {
  return {
    type: 'integration',
    prompt: `Genera tests de integración para "${options.functionName}".

Requisitos:
- Usar MSW (Mock Service Worker) para mockear APIs
- Testear flujo completo: llamada API → procesamiento → renderizado
- Verificar interacciones entre componentes
- Usar React Testing Library para renderizado
- Mockear dependencias externas (APIs, servicios)
- Verificar estados de carga, éxito y error
- Tests deben ser aislados y usar setup/teardown apropiados`,
    examples: [
      `import { render, screen, waitFor } from '@testing-library/react'
import { server } from '../mocks/server'
import { http, HttpResponse } from 'msw'

describe('${options.functionName} Integration', () => {
  it('should integrate with API correctly', async () => {
    server.use(
      http.get('/api/endpoint', () => {
        return HttpResponse.json({ data: 'test' })
      })
    )
    
    render(<Component />)
    await waitFor(() => {
      expect(screen.getByText('test')).toBeInTheDocument()
    })
  })
})`,
    ],
  }
}

/**
 * Genera prompt para tests E2E
 */
function generateE2ETestPrompt(options: TestGenerationOptions): TestPrompt {
  return {
    type: 'e2e',
    prompt: `Genera tests E2E con Playwright para el flujo que incluye "${options.functionName}".

Requisitos:
- Testear flujo completo de usuario de principio a fin
- Usar page.goto(), page.click(), page.fill() para interacciones
- Mockear APIs con page.route()
- Verificar navegación y cambios de URL
- Verificar elementos visibles en la página
- Incluir tests de diferentes navegadores (chromium, firefox, webkit)
- Tests deben ser independientes y limpiar estado después
- Usar expect() de Playwright para aserciones`,
    examples: [
      `import { test, expect } from '@playwright/test'

test.describe('${options.functionName} E2E', () => {
  test('should complete user flow', async ({ page }) => {
    await page.goto('/')
    
    // Interacciones del usuario
    await page.getByRole('button', { name: /action/i }).click()
    
    // Verificaciones
    await expect(page).toHaveURL(/expected-url/)
    await expect(page.getByText('Expected text')).toBeVisible()
  })
})`,
    ],
  }
}

/**
 * Template para generar archivo de test completo
 */
export function generateTestFile(options: TestGenerationOptions): string {
  const prompts = generateTestPrompts(options)
  const unitPrompt = prompts.find((p) => p.type === 'unit')

  if (!unitPrompt) {
    return ''
  }

  return `/**
 * Generated Tests for ${options.functionName}
 * Auto-generated using test generator
 */

import { describe, it, expect } from 'vitest'
import { ${options.functionName} } from '${options.functionPath}'

${unitPrompt.prompt}

// TODO: Implementar tests según el prompt generado
`
}

/**
 * Prompt template para usar con Cursor AI o ChatGPT
 */
export function getCursorPrompt(options: TestGenerationOptions): string {
  const prompts = generateTestPrompts(options)
  
  return `Analiza la función "${options.functionName}" en "${options.functionPath}" y genera tests completos que cubran:

${prompts.map((p, i) => `
${i + 1}. ${p.type.toUpperCase()} TESTS:
${p.prompt}
`).join('\n')}

Genera código TypeScript/React completo con:
- Imports correctos
- Estructura organizada
- Comentarios explicativos
- Mocks apropiados
- Cobertura completa de casos`
}

