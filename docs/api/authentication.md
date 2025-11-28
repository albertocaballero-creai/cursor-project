# Autenticación API

## Overview

La API utiliza **JWT (JSON Web Tokens)** para autenticación. El sistema implementa tokens de acceso y refresh tokens para mayor seguridad.

## Flujo de Autenticación

### 1. Registro de Usuario

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Respuesta exitosa (201):**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

### 2. Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Respuesta exitosa (200):**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

### 3. Usar Token en Requests

Incluye el token en el header `Authorization`:

```http
GET /api/products
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Refrescar Token

Cuando el access token expire, usa el refresh token:

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Respuesta exitosa (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

## Configuración de Tokens

- **Access Token Expiry**: 30 minutos (1800 segundos)
- **Refresh Token Expiry**: 7 días
- **Algorithm**: HS256
- **Token Rotation**: Los refresh tokens se rotan en cada refresh

## Manejo de Errores

### 401 Unauthorized

```json
{
  "detail": "Invalid credentials"
}
```

### 400 Bad Request

```json
{
  "detail": "Email already registered"
}
```

## Seguridad

### Mejores Prácticas

1. **Almacenar tokens de forma segura**: Usa `httpOnly` cookies o `localStorage` con precaución
2. **No exponer tokens en logs**: Los tokens nunca deben aparecer en logs
3. **HTTPS en producción**: Siempre usa HTTPS para proteger tokens en tránsito
4. **Validar tokens en cada request**: El backend valida tokens en cada request protegido
5. **Refresh automático**: Implementa refresh automático antes de que expire el token

### Implementación en Frontend

El frontend implementa refresh automático cuando el token está a punto de expirar (< 5 minutos):

```typescript
// El apiClient maneja esto automáticamente
const tokenExpiry = localStorage.getItem('auth_token_expiry')
if (expiryTime - now < 5 * 60 * 1000) {
  // Refresh automático en background
  refreshAccessToken(refreshToken)
}
```

## Endpoints Protegidos

Los siguientes endpoints requieren autenticación:

- `POST /api/products` - Crear producto
- `PUT /api/products/{id}` - Actualizar producto
- `DELETE /api/products/{id}` - Eliminar producto
- Todos los endpoints de administración

## Testing

Para probar endpoints protegidos:

```bash
# 1. Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# 2. Usar token
curl -X GET http://localhost:8000/api/products \
  -H "Authorization: Bearer <token>"
```

