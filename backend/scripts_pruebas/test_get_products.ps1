# Script de Prueba: GET /api/products/
# Este script prueba el endpoint de listar productos

Write-Host "🧪 Prueba 1: GET /api/products/ - Listar todos los productos" -ForegroundColor Cyan
Write-Host ""

try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/products/" -Method GET -UseBasicParsing
    $json = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Resultados:" -ForegroundColor Yellow
    Write-Host "  - Total productos: $($json.total)"
    Write-Host "  - Página actual: $($json.page)"
    Write-Host "  - Límite por página: $($json.limit)"
    Write-Host "  - Total páginas: $($json.total_pages)"
    Write-Host ""
    Write-Host "📦 Primeros productos:" -ForegroundColor Yellow
    $json.data | Select-Object -First 3 | ForEach-Object {
        Write-Host "  - [$($_.id)] $($_.name) - $($_.price) USD - Stock: $($_.stock)"
    }
    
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

