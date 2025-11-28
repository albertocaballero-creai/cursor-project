# Script de Prueba: DELETE /api/products/{id}
# Este script prueba el endpoint de eliminar (soft delete) un producto

param(
    [int]$ProductId = 1
)

Write-Host "🧪 Prueba 5: DELETE /api/products/$ProductId - Eliminar producto (soft delete)" -ForegroundColor Cyan
Write-Host ""

Write-Host "⚠️  Nota: Este es un soft delete (is_active = false), no elimina físicamente" -ForegroundColor Yellow
Write-Host ""

try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/products/$ProductId" -Method DELETE -UseBasicParsing
    $result = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "✅ $($result.message)" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 Verificación:" -ForegroundColor Yellow
    Write-Host "  El producto con ID $ProductId ahora tiene is_active = false"
    Write-Host "  No aparecerá en búsquedas con is_active=true"
    
    Write-Host ""
    Write-Host "🔍 Verificando que el producto no aparece en listados activos..." -ForegroundColor Cyan
    Start-Sleep -Seconds 1
    
    $listResponse = Invoke-WebRequest -Uri "http://localhost:8000/api/products/?is_active=true" -Method GET -UseBasicParsing
    $listData = $listResponse.Content | ConvertFrom-Json
    $productInList = $listData.data | Where-Object { $_.id -eq $ProductId }
    
    if ($productInList) {
        Write-Host "⚠️  El producto aún aparece en la lista (puede ser caché)" -ForegroundColor Yellow
    } else {
        Write-Host "✅ Confirmado: El producto no aparece en listados activos" -ForegroundColor Green
    }
    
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

