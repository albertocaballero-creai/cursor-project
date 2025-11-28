# Conexión Frontend - Backend

## ✅ Estado Actual de la Conexión

### Backend (Puerto 8000)
- **URL Base**: `http://localhost:8000`
- **Endpoints**:
  - Products: `/api/products/*`
  - Auth: `/api/auth/*`
- **CORS**: Configurado para permitir todas las solicitudes (`allow_origins=["*"]`)

### Frontend (Puerto 3000)
- **URL Base**: `http://localhost:3000`
- **API Client Base URL**: `http://localhost:8000` (por defecto)
- **Proxy Vite**: `/api` → `http://localhost:8000`

## 🔍 Análisis de la Configuración

### ✅ Configuración Correcta

1. **Backend Routes**:
   ```python
   # backend/src/products/infrastructure/api/product_routes.py
   router = APIRouter(prefix="/api/products", tags=["Products"])
   
   # backend/src/users/infrastructure/api/auth_routes.py
   router = APIRouter(prefix="/api/auth", tags=["Authentication"])
   ```

2. **Frontend API Client**:
   ```typescript
   // frontend/src/shared/services/apiClient.ts
   const apiBaseUrl = baseURL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
   this.client = axios.create({
     baseURL: apiBaseUrl,  // http://localhost:8000
   })
   ```

3. **Frontend API Calls**:
   ```typescript
   // frontend/src/features/Products/services/productsApi.ts
   await apiClient.get('/api/products')  // → http://localhost:8000/api/products ✅
   ```

### ⚠️ Observaciones

1. **Proxy Vite Redundante**: 
   - El proxy en `vite.config.ts` (`/api` → `http://localhost:8000`) no se usa porque el `apiClient` ya tiene `baseURL` configurado.
   - El proxy solo sería útil si se usaran rutas relativas sin `baseURL`.

2. **CORS Permisivo**:
   - El backend permite todas las solicitudes (`allow_origins=["*"]`).
   - En producción, debería ser más restrictivo.

## 🧪 Cómo Verificar la Conexión

### 1. Verificar que el Backend está corriendo:
```bash
cd backend
python main.py
# Debería mostrar: "🚀 Starting E-commerce API..."
# Verificar en: http://localhost:8000/docs
```

### 2. Verificar que el Frontend está corriendo:
```bash
cd frontend
pnpm dev
# Debería mostrar: "Local: http://localhost:3000"
```

### 3. Probar la conexión:
- Abrir el navegador en `http://localhost:3000`
- Abrir DevTools (F12) → Network tab
- Intentar cargar productos
- Verificar que las peticiones van a `http://localhost:8000/api/products`

## 🔧 Posibles Problemas y Soluciones

### Problema 1: CORS Error
**Síntoma**: Error en consola del navegador sobre CORS
**Solución**: El backend ya tiene CORS configurado, pero verificar que esté activo.

### Problema 2: Connection Refused
**Síntoma**: Error "ECONNREFUSED" o "Network Error"
**Solución**: 
- Verificar que el backend esté corriendo en puerto 8000
- Verificar que no haya firewall bloqueando

### Problema 3: 404 Not Found
**Síntoma**: Las peticiones devuelven 404
**Solución**: 
- Verificar que los routers estén incluidos en `main.py`
- Verificar que los prefijos de las rutas sean correctos

### Problema 4: Proxy no funciona
**Síntoma**: Si se usa el proxy de Vite pero no funciona
**Solución**: 
- El proxy solo funciona en desarrollo (`pnpm dev`)
- No funciona en producción (`pnpm build`)
- Mejor usar `baseURL` en `apiClient` (como está ahora)

## 📝 Recomendaciones

1. **Usar Variables de Entorno**:
   - Crear `.env` en frontend con `VITE_API_BASE_URL=http://localhost:8000`
   - Esto permite cambiar la URL fácilmente por ambiente

2. **Mejorar CORS en Producción**:
   ```python
   # backend/main.py
   allow_origins=[
       "http://localhost:3000",
       "https://tu-dominio.com"
   ]
   ```

3. **Mantener el Proxy de Vite**:
   - Aunque no se use ahora, puede ser útil para desarrollo
   - Permite cambiar fácilmente entre ambientes

## ✅ Conclusión

**La conexión está correctamente configurada**. El frontend puede comunicarse con el backend sin problemas. Los endpoints están alineados y CORS está configurado.

Para verificar que todo funciona:
1. Ejecutar el backend: `cd backend && python main.py`
2. Ejecutar el frontend: `cd frontend && pnpm dev`
3. Abrir `http://localhost:3000` y verificar que los productos se cargan correctamente

