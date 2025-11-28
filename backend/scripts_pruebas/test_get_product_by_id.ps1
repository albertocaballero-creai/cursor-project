# Script de Prueba: GET /api/products/{id}
# Este script prueba el endpoint de obtener un producto por ID

param(
    [int]$ProductId = 1
)

Write-Host "🧪 Prueba 2: GET /api/products/$ProductId - Obtener producto por ID" -ForegroundColor Cyan
Write-Host ""

try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/products/$ProductId" -Method GET -UseBasicParsing
    $product = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host ""
    Write-Host "📦 Detalles del Producto:" -ForegroundColor Yellow
    Write-Host "  ID: $($product.id)"
    Write-Host "  Nombre: $($product.name)"
    Write-Host "  Precio: $($product.price) USD"
    Write-Host "  Stock: $($product.stock)"
    Write-Host "  Categoría: $($product.category)"
    Write-Host "  Descripción: $($product.description)"
    Write-Host "  Activo: $($product.is_active)"
    Write-Host "  Creado: $($product.created_at)"
    Write-Host "  Actualizado: $($product.updated_at)"
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response.StatusCode -eq 404) {
        Write-Host "⚠️  Producto con ID $ProductId no encontrado" -ForegroundColor Yellow
    } elseif ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

