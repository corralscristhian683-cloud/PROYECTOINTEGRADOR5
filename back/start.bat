@echo off
echo ========================================
echo Iniciando servidor backend ProyectoI...
echo ========================================

echo Verificando dependencias...
if not exist "node_modules" (
    echo Las dependencias no están instaladas.
    echo Ejecutando instalación automática...
    call install.bat
    if %errorlevel% neq 0 (
        echo ERROR: Falló la instalación
        pause
        exit /b 1
    )
)

echo.
echo Iniciando servidor en puerto 3000...
echo URL: http://localhost:3000
echo Health Check: http://localhost:3000/api/health
echo.
echo Presione Ctrl+C para detener el servidor
echo.

npm start