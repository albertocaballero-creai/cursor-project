/**
 * MSW Server Setup
 * Configuración del servidor de mocks para tests
 */

import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/**
 * Servidor MSW para tests de Node.js (Vitest, Jest)
 * Usa este servidor para tests de integración
 * 
 * Importa este servidor en tus tests y configura:
 * 
 * import { server } from '@test/mocks/server'
 * 
 * beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
 * afterEach(() => server.resetHandlers())
 * afterAll(() => server.close())
 */
export const server = setupServer(...handlers)

