@echo off
echo 🔧 Setting up Cursor CLI...

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    exit /b 1
)

echo ✓ Node.js version:
node -v

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install dependencies
    exit /b 1
)

REM Build TypeScript
echo 🏗️  Building TypeScript...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to build TypeScript
    exit /b 1
)

echo ✅ Cursor CLI setup complete!
echo.
echo You can now use the CLI with:
echo   node bin\cursor.js agents status
echo   node bin\cursor.js integrations test slack
echo   node bin\cursor.js bugbot validate-config
echo   node bin\cursor.js automation report --period 30days

