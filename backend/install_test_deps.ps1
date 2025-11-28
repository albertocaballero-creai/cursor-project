# Script para instalar dependencias de testing
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    📦 INSTALANDO DEPENDENCIAS DE TESTING" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Verificar que estamos en la carpeta backend
if (-not (Test-Path "pytest.ini")) {
    Write-Host "❌ ERROR: Este script debe ejecutarse desde la carpeta backend/" -ForegroundColor Red
    exit 1
}

# Verificar/crear entorno virtual
if (-not (Test-Path "venv\Scripts\activate.ps1")) {
    Write-Host "🔧 Creando entorno virtual..." -ForegroundColor Yellow
    python -m venv venv
}

# Activar entorno virtual
Write-Host "🔧 Activando entorno virtual..." -ForegroundColor Yellow
& ".\venv\Scripts\activate.ps1"

# Instalar dependencias
Write-Host ""
Write-Host "📦 Instalando dependencias de producción..." -ForegroundColor Green
pip install -r requirements.txt

Write-Host ""
Write-Host "📦 Instalando dependencias de desarrollo..." -ForegroundColor Green
pip install -r requirements-dev.txt

Write-Host ""
Write-Host "✅ Dependencias instaladas correctamente!" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Ahora puedes ejecutar:" -ForegroundColor Cyan
Write-Host "   pytest tests/ -v" -ForegroundColor Gray
Write-Host "   pytest tests/ --cov=src --cov-report=html" -ForegroundColor Gray
Write-Host ""

