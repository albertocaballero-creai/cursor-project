# Script de Verificación del Proyecto E-commerce
# Verifica que el proyecto cumple con el esquema de ejercicio_1.md

Write-Host "🔍 Verificando Proyecto E-commerce..." -ForegroundColor Cyan
Write-Host ""

$errors = @()
$warnings = @()
$success = @()

# 1. Verificar Core Application
Write-Host "1️⃣ Verificando Core Application..." -ForegroundColor Yellow

# Frontend
if (Test-Path "frontend/package.json") {
    $success += "✅ Frontend package.json existe"
} else {
    $errors += "❌ Frontend package.json no encontrado"
}

if (Test-Path "frontend/src/main.tsx") {
    $success += "✅ Frontend main.tsx existe"
} else {
    $errors += "❌ Frontend main.tsx no encontrado"
}

# Backend
if (Test-Path "backend/main.py") {
    $success += "✅ Backend main.py existe"
} else {
    $errors += "❌ Backend main.py no encontrado"
}

if (Test-Path "backend/requirements.txt") {
    $success += "✅ Backend requirements.txt existe"
} else {
    $errors += "❌ Backend requirements.txt no encontrado"
}

# Infrastructure
if (Test-Path "docker-compose.yml") {
    $success += "✅ docker-compose.yml existe"
} else {
    $errors += "❌ docker-compose.yml no encontrado"
}

if (Test-Path "infra/terraform") {
    $success += "✅ Terraform infrastructure existe"
} else {
    $warnings += "⚠️ Terraform infrastructure no encontrado"
}

# 2. Verificar Documentation
Write-Host "2️⃣ Verificando Documentation & Knowledge..." -ForegroundColor Yellow

if (Test-Path "docs") {
    $success += "✅ Documentación existe"
} else {
    $errors += "❌ Documentación no encontrada"
}

if (Test-Path ".cursor/rules") {
    $success += "✅ Cursor rules existen"
} else {
    $warnings += "⚠️ Cursor rules no encontradas"
}

if (Test-Path ".cursor/memories") {
    $success += "✅ Decision records existen"
} else {
    $warnings += "⚠️ Decision records no encontrados"
}

# 3. Verificar Advanced Automation
Write-Host "3️⃣ Verificando Advanced Automation..." -ForegroundColor Yellow

if (Test-Path ".github/workflows") {
    $success += "✅ CI/CD workflows existen"
} else {
    $errors += "❌ CI/CD workflows no encontrados"
}

if (Test-Path ".cursor/agents") {
    $success += "✅ Background agents configurados"
} else {
    $warnings += "⚠️ Background agents no encontrados"
}

if (Test-Path ".cursor/config/bugbot.json") {
    $success += "✅ BugBot configurado"
} else {
    $warnings += "⚠️ BugBot no configurado"
}

# 4. Verificar Comprehensive Testing
Write-Host "4️⃣ Verificando Comprehensive Testing..." -ForegroundColor Yellow

if (Test-Path "backend/tests") {
    $success += "✅ Backend tests existen"
} else {
    $warnings += "⚠️ Backend tests no encontrados"
}

if (Test-Path "frontend/src/test") {
    $success += "✅ Frontend tests existen"
} else {
    $warnings += "⚠️ Frontend tests no encontrados"
}

# 5. Verificar MCP Integrations
Write-Host "5️⃣ Verificando MCP Integrations..." -ForegroundColor Yellow

if (Test-Path ".cursor/mcp-settings.json") {
    $success += "✅ MCP settings configurados"
} else {
    $errors += "❌ MCP settings no encontrados"
}

if (Test-Path "src/mcp/internal-api-server.ts") {
    $success += "✅ Internal API MCP server existe"
} else {
    $errors += "❌ Internal API MCP server no encontrado"
}

if (Test-Path "src/mcp/monitoring-server.ts") {
    $success += "✅ Monitoring MCP server existe"
} else {
    $errors += "❌ Monitoring MCP server no encontrado"
}

if (Test-Path "src/mcp/package.json") {
    $success += "✅ MCP package.json existe"
} else {
    $warnings += "⚠️ MCP package.json no encontrado"
}

# Verificar si MCPs están compilados
if (Test-Path "src/mcp/dist") {
    $success += "✅ MCPs compilados"
} else {
    $warnings += "⚠️ MCPs no compilados (ejecutar: cd src/mcp && npm install && npm run build)"
}

# Resumen
Write-Host ""
Write-Host "📊 RESUMEN DE VERIFICACIÓN" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "✅ Éxitos: $($success.Count)" -ForegroundColor Green
Write-Host "⚠️ Advertencias: $($warnings.Count)" -ForegroundColor Yellow
Write-Host "❌ Errores: $($errors.Count)" -ForegroundColor Red
Write-Host ""

if ($errors.Count -gt 0) {
    Write-Host "❌ ERRORES ENCONTRADOS:" -ForegroundColor Red
    foreach ($error in $errors) {
        Write-Host "  $error" -ForegroundColor Red
    }
    Write-Host ""
}

if ($warnings.Count -gt 0) {
    Write-Host "⚠️ ADVERTENCIAS:" -ForegroundColor Yellow
    foreach ($warning in $warnings) {
        Write-Host "  $warning" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Calcular porcentaje de completitud
$total = $success.Count + $warnings.Count + $errors.Count
$completion = [math]::Round(($success.Count / $total) * 100, 1)

Write-Host "📈 Completitud del Proyecto: $completion%" -ForegroundColor Cyan
Write-Host ""

if ($errors.Count -eq 0) {
    Write-Host "✅ Proyecto verificado correctamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 Próximos pasos:" -ForegroundColor Cyan
    Write-Host "  1. Compilar MCPs: cd src/mcp && npm install && npm run build" -ForegroundColor White
    Write-Host "  2. Ejecutar tests: verificar que todos los tests pasan" -ForegroundColor White
    Write-Host "  3. Revisar advertencias si es necesario" -ForegroundColor White
    exit 0
} else {
    Write-Host "❌ Hay errores que deben corregirse antes de continuar" -ForegroundColor Red
    exit 1
}

