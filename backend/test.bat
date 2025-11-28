@echo off
REM Script simple para ejecutar tests usando el entorno virtual

echo ========================================
echo    EJECUTANDO TESTS - Backend
echo ========================================
echo.

REM Verificar que estamos en backend
if not exist "pytest.ini" (
    echo ERROR: Ejecuta este script desde la carpeta backend/
    exit /b 1
)

REM Verificar/crear venv
if not exist "venv\Scripts\python.exe" (
    echo Creando entorno virtual...
    python -m venv venv
    echo Instalando dependencias...
    call venv\Scripts\activate.bat
    python -m pip install --upgrade pip -q
    python -m pip install -r requirements.txt -q
    echo Entorno configurado!
    echo.
)

REM Usar el Python del venv
echo Ejecutando tests...
venv\Scripts\python.exe -m pytest tests/ -v

pause

