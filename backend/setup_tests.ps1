# Script completo para configurar y ejecutar tests
# Este script verifica todo y configura el entorno correctamente

Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    🔧 CONFIGURACIÓN DE TESTS - Backend" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Verificar que estamos en la carpeta backend
if (-not (Test-Path "pytest.ini")) {
    Write-Host "❌ ERROR: Este script debe ejecutarse desde la carpeta backend/" -ForegroundColor Red
    Write-Host "   Ubicación actual: $(Get-Location)" -ForegroundColor Yellow
    exit 1
}

# Verificar Python
Write-Host "🐍 Verificando Python..." -ForegroundColor Yellow
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ ERROR: Python no está instalado o no está en el PATH" -ForegroundColor Red
    exit 1
}
Write-Host "   ✅ $pythonVersion" -ForegroundColor Green

# Crear/verificar entorno virtual
Write-Host ""
Write-Host "🔧 Configurando entorno virtual..." -ForegroundColor Yellow
if (-not (Test-Path "venv\Scripts\activate.ps1")) {
    Write-Host "   Creando entorno virtual..." -ForegroundColor Gray
    python -m venv venv
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: No se pudo crear el entorno virtual" -ForegroundColor Red
        exit 1
    }
    Write-Host "   ✅ Entorno virtual creado" -ForegroundColor Green
} else {
    Write-Host "   ✅ Entorno virtual ya existe" -ForegroundColor Green
}

# Activar entorno virtual
Write-Host ""
Write-Host "🔧 Activando entorno virtual..." -ForegroundColor Yellow
& ".\venv\Scripts\activate.ps1"

# Verificar que estamos usando el Python del venv
$venvPython = & ".\venv\Scripts\python.exe" --version 2>&1
Write-Host "   ✅ Python del venv: $venvPython" -ForegroundColor Green

# Actualizar pip
Write-Host ""
Write-Host "📦 Actualizando pip..." -ForegroundColor Yellow
& ".\venv\Scripts\python.exe" -m pip install --upgrade pip --quiet
Write-Host "   ✅ pip actualizado" -ForegroundColor Green

# Instalar dependencias de producción
Write-Host ""
Write-Host "📦 Instalando dependencias de producción..." -ForegroundColor Yellow
& ".\venv\Scripts\python.exe" -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ ERROR: No se pudieron instalar las dependencias de producción" -ForegroundColor Red
    exit 1
}
Write-Host "   ✅ Dependencias de producción instaladas" -ForegroundColor Green

# Instalar dependencias de desarrollo
Write-Host ""
Write-Host "📦 Instalando dependencias de desarrollo..." -ForegroundColor Yellow
if (Test-Path "requirements-dev.txt") {
    & ".\venv\Scripts\python.exe" -m pip install -r requirements-dev.txt
    if ($LASTEXITCODE -ne 0) {
        Write-Host "⚠️  ADVERTENCIA: Algunas dependencias de desarrollo no se instalaron" -ForegroundColor Yellow
    } else {
        Write-Host "   ✅ Dependencias de desarrollo instaladas" -ForegroundColor Green
    }
}

# Verificar instalación de módulos críticos
Write-Host ""
Write-Host "🔍 Verificando módulos instalados..." -ForegroundColor Yellow
$modules = @("fastapi", "pytest", "pytest-cov", "pytest-asyncio", "jwt")
$allInstalled = $true
foreach ($module in $modules) {
    $installed = & ".\venv\Scripts\python.exe" -m pip show $module 2>$null
    if ($installed) {
        Write-Host "   ✅ $module" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $module (no instalado)" -ForegroundColor Red
        $allInstalled = $false
    }
}

if (-not $allInstalled) {
    Write-Host ""
    Write-Host "⚠️  Algunos módulos no están instalados. Instalando..." -ForegroundColor Yellow
    & ".\venv\Scripts\python.exe" -m pip install fastapi pytest pytest-cov pytest-asyncio pyjwt
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                    ✅ CONFIGURACIÓN COMPLETA" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Ahora puedes ejecutar tests:" -ForegroundColor Cyan
Write-Host "   .\run_tests.ps1 unit          - Tests unitarios" -ForegroundColor Gray
Write-Host "   .\run_tests.ps1 integration  - Tests de integración" -ForegroundColor Gray
Write-Host "   .\run_tests.ps1 all          - Todos los tests" -ForegroundColor Gray
Write-Host ""
Write-Host "   O manualmente:" -ForegroundColor Cyan
Write-Host "   .\venv\Scripts\activate" -ForegroundColor Gray
Write-Host "   pytest tests/unit -v" -ForegroundColor Gray
Write-Host ""

