@echo off
echo ========================================
echo Instalando dependencias del backend...
echo ========================================

echo Verificando Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js no está instalado
    echo Por favor instale Node.js desde https://nodejs.org/
    pause
    exit /b 1
)

echo Verificando npm...
npm --version
if %errorlevel% neq 0 (
    echo ERROR: npm no está disponible
    pause
    exit /b 1
)

echo.
echo Instalando dependencias...
npm install

if %errorlevel% neq 0 (
    echo ERROR: Falló la instalación de dependencias
    pause
    exit /b 1
)

echo.
echo ========================================
echo ¡Instalación completada exitosamente!
echo ========================================
echo.
echo Para iniciar el servidor ejecute:
echo   npm start
echo.
echo Para desarrollo con auto-reload:
echo   npm run dev
echo.
pause