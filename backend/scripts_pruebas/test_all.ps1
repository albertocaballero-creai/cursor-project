# Script de Prueba Completo
# Ejecuta todas las pruebas en secuencia

Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    🧪 SUITE DE PRUEBAS COMPLETA - E-commerce API" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Verificar que el backend está corriendo
Write-Host "🔍 Verificando que el backend está corriendo..." -ForegroundColor Yellow
try {
    $healthCheck = Invoke-WebRequest -Uri "http://localhost:8000/health" -Method GET -UseBasicParsing -TimeoutSec 3
    Write-Host "✅ Backend está corriendo correctamente" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ ERROR: El backend no está corriendo!" -ForegroundColor Red
    Write-Host "   Por favor, ejecuta: python main.py" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

# Ejecutar todas las pruebas
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""

# Prueba 1: GET /api/products/
& "$PSScriptRoot\test_get_products.ps1"
Start-Sleep -Seconds 1

# Prueba 2: GET /api/products/{id}
& "$PSScriptRoot\test_get_product_by_id.ps1" -ProductId 1
Start-Sleep -Seconds 1

# Prueba 3: POST /api/products/
& "$PSScriptRoot\test_create_product.ps1"
Start-Sleep -Seconds 1

# Obtener el ID del producto creado
$createdProductId = $null
if (Test-Path "$PSScriptRoot\last_created_product_id.txt") {
    $createdProductId = Get-Content "$PSScriptRoot\last_created_product_id.txt"
}

# Prueba 4: PUT /api/products/{id}
if ($createdProductId) {
    & "$PSScriptRoot\test_update_product.ps1" -ProductId $createdProductId
} else {
    & "$PSScriptRoot\test_update_product.ps1" -ProductId 1
}
Start-Sleep -Seconds 1

# Prueba 5: DELETE /api/products/{id} (usar un ID que no sea importante)
Write-Host "⚠️  Omitiendo prueba de DELETE para no eliminar productos importantes" -ForegroundColor Yellow
Write-Host "   Puedes ejecutar manualmente: .\test_delete_product.ps1 -ProductId <ID>" -ForegroundColor Yellow
Write-Host ""

Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    ✅ PRUEBAS COMPLETADAS" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📚 Para más información, consulta: GUIA_PRUEBAS_PASO_A_PASO.md" -ForegroundColor Cyan
Write-Host "🌐 Swagger UI: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""

