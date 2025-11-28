# Script de Prueba: PUT /api/products/{id}
# Este script prueba el endpoint de actualizar un producto

param(
    [int]$ProductId = 1
)

Write-Host "🧪 Prueba 4: PUT /api/products/$ProductId - Actualizar producto" -ForegroundColor Cyan
Write-Host ""

# Datos a actualizar
$updateData = @{
    price = 149.99
    stock = 30
    description = "Descripción actualizada desde PowerShell - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
}

Write-Host "📝 Datos a actualizar:" -ForegroundColor Yellow
$updateData | ConvertTo-Json | Write-Host
Write-Host ""

try {
    $body = $updateData | ConvertTo-Json
    $headers = @{
        "Content-Type" = "application/json"
    }
    
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/products/$ProductId" -Method PUT -Body $body -Headers $headers -UseBasicParsing
    $updatedProduct = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "✅ Producto actualizado exitosamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📦 Producto Actualizado:" -ForegroundColor Yellow
    Write-Host "  ID: $($updatedProduct.id)"
    Write-Host "  Nombre: $($updatedProduct.name)"
    Write-Host "  Precio: $($updatedProduct.price) USD (actualizado)"
    Write-Host "  Stock: $($updatedProduct.stock) (actualizado)"
    Write-Host "  Descripción: $($updatedProduct.description) (actualizada)"
    Write-Host "  Última actualización: $($updatedProduct.updated_at)"
    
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

