# Script de Prueba: POST /api/products/
# Este script prueba el endpoint de crear un nuevo producto

Write-Host "🧪 Prueba 3: POST /api/products/ - Crear nuevo producto" -ForegroundColor Cyan
Write-Host ""

# Datos del producto a crear
$productData = @{
    name = "Producto de Prueba $(Get-Date -Format 'yyyyMMddHHmmss')"
    price = 99.99
    stock = 25
    category = "Electronics"
    description = "Este es un producto creado desde PowerShell para pruebas"
    is_active = $true
}

Write-Host "📝 Datos a enviar:" -ForegroundColor Yellow
$productData | ConvertTo-Json | Write-Host
Write-Host ""

try {
    $body = $productData | ConvertTo-Json
    $headers = @{
        "Content-Type" = "application/json"
    }
    
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/products/" -Method POST -Body $body -Headers $headers -UseBasicParsing
    $createdProduct = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "✅ Producto creado exitosamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📦 Producto Creado:" -ForegroundColor Yellow
    Write-Host "  ID: $($createdProduct.id)"
    Write-Host "  Nombre: $($createdProduct.name)"
    Write-Host "  Precio: $($createdProduct.price) USD"
    Write-Host "  Stock: $($createdProduct.stock)"
    Write-Host "  Categoría: $($createdProduct.category)"
    
    # Guardar el ID para pruebas posteriores
    $createdProduct.id | Out-File -FilePath "last_created_product_id.txt" -NoNewline
    Write-Host ""
    Write-Host "💾 ID guardado en last_created_product_id.txt para pruebas posteriores" -ForegroundColor Cyan
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

