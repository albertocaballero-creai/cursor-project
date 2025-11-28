# Script para ejecutar tests del backend
# Uso: .\run_tests.ps1 [unit|integration|e2e|all]

param(
    [Parameter(Position=0)]
    [ValidateSet('unit', 'integration', 'e2e', 'all', 'coverage')]
    [string]$Type = 'all'
)

Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    🧪 EJECUTANDO TESTS - Backend (Python/FastAPI)" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Verificar que estamos en la carpeta backend
if (-not (Test-Path "pytest.ini")) {
    Write-Host "❌ ERROR: Este script debe ejecutarse desde la carpeta backend/" -ForegroundColor Red
    Write-Host "   Ubicación actual: $(Get-Location)" -ForegroundColor Yellow
    exit 1
}

# Verificar que el entorno virtual existe
if (-not (Test-Path "venv\Scripts\activate.ps1")) {
    Write-Host "⚠️  ADVERTENCIA: No se encontró el entorno virtual (venv)" -ForegroundColor Yellow
    Write-Host "   Ejecuta primero: .\install_test_deps.ps1" -ForegroundColor Yellow
    exit 1
}

# Activar entorno virtual
Write-Host "🔧 Activando entorno virtual..." -ForegroundColor Yellow
& ".\venv\Scripts\activate.ps1"

# Verificar que estamos usando el Python del venv
$venvPython = & ".\venv\Scripts\python.exe" --version 2>&1
Write-Host "   Usando: $venvPython" -ForegroundColor Gray

# Verificar que las dependencias están instaladas
Write-Host "🔍 Verificando dependencias..." -ForegroundColor Yellow
$fastapiInstalled = & ".\venv\Scripts\python.exe" -m pip show fastapi 2>$null
if (-not $fastapiInstalled) {
    Write-Host "⚠️  Dependencias no instaladas. Instalando..." -ForegroundColor Yellow
    & ".\venv\Scripts\python.exe" -m pip install -r requirements.txt -q
    Write-Host "   ✅ Dependencias instaladas" -ForegroundColor Green
}

# Verificar que pytest-cov está instalado (si se necesita coverage)
if ($Type -eq 'coverage') {
    $pytestCovInstalled = & ".\venv\Scripts\python.exe" -m pip show pytest-cov 2>$null
    if (-not $pytestCovInstalled) {
        Write-Host "⚠️  pytest-cov no está instalado. Instalando..." -ForegroundColor Yellow
        & ".\venv\Scripts\python.exe" -m pip install pytest-cov pytest-asyncio -q
    }
}

# Ejecutar tests según el tipo usando el Python del venv
Write-Host ""
switch ($Type) {
    'unit' {
        Write-Host "📦 Ejecutando tests unitarios..." -ForegroundColor Green
        & ".\venv\Scripts\python.exe" -m pytest tests/unit -v
    }
    'integration' {
        Write-Host "🔗 Ejecutando tests de integración..." -ForegroundColor Green
        & ".\venv\Scripts\python.exe" -m pytest tests/integration -v
    }
    'e2e' {
        Write-Host "🌐 Ejecutando tests E2E..." -ForegroundColor Green
        Write-Host "⚠️  Asegúrate de que el servidor esté corriendo (python main.py)" -ForegroundColor Yellow
        & ".\venv\Scripts\python.exe" -m pytest tests/e2e -v
    }
    'coverage' {
        Write-Host "📊 Ejecutando tests con coverage..." -ForegroundColor Green
        & ".\venv\Scripts\python.exe" -m pytest tests/ -v --cov=src --cov-report=html --cov-report=term-missing
        Write-Host ""
        Write-Host "✅ Reporte de coverage generado en: htmlcov/index.html" -ForegroundColor Green
    }
    'all' {
        Write-Host "🚀 Ejecutando todos los tests..." -ForegroundColor Green
        & ".\venv\Scripts\python.exe" -m pytest tests/ -v
    }
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    ✅ TESTS COMPLETADOS" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Comandos disponibles:" -ForegroundColor Cyan
Write-Host "   .\run_tests.ps1 unit          - Solo tests unitarios" -ForegroundColor Gray
Write-Host "   .\run_tests.ps1 integration   - Solo tests de integración" -ForegroundColor Gray
Write-Host "   .\run_tests.ps1 e2e          - Solo tests E2E" -ForegroundColor Gray
Write-Host "   .\run_tests.ps1 all          - Todos los tests" -ForegroundColor Gray
Write-Host "   .\run_tests.ps1 coverage     - Tests con coverage" -ForegroundColor Gray
Write-Host ""

