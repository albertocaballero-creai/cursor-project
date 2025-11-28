# Script simple para ejecutar tests - USA EL ENTORNO VIRTUAL
# Uso: .\test.ps1 [unit|integration|e2e|all]

param(
    [Parameter(Position=0)]
    [ValidateSet('unit', 'integration', 'e2e', 'all')]
    [string]$Type = 'all'
)

# Verificar que estamos en backend
if (-not (Test-Path "pytest.ini")) {
    Write-Host "❌ ERROR: Ejecuta este script desde la carpeta backend/" -ForegroundColor Red
    exit 1
}

# Verificar/crear venv
if (-not (Test-Path "venv\Scripts\python.exe")) {
    Write-Host "🔧 Creando entorno virtual..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "📦 Instalando dependencias..." -ForegroundColor Yellow
    & ".\venv\Scripts\python.exe" -m pip install --upgrade pip -q
    & ".\venv\Scripts\python.exe" -m pip install -r requirements.txt -q
    Write-Host "✅ Entorno configurado" -ForegroundColor Green
}

# Usar el Python del venv para ejecutar pytest
$pythonExe = ".\venv\Scripts\python.exe"

Write-Host "🧪 Ejecutando tests $Type..." -ForegroundColor Cyan

switch ($Type) {
    'unit' { & $pythonExe -m pytest tests/unit -v }
    'integration' { & $pythonExe -m pytest tests/integration -v }
    'e2e' { & $pythonExe -m pytest tests/e2e -v }
    'all' { & $pythonExe -m pytest tests/ -v }
}

