@echo off
echo ========================================
echo    REINICIANDO BACKEND CON CORS CORREGIDO
echo ========================================

cd backend

echo.
echo 🛑 Deteniendo procesos en puerto 3000...
netstat -ano | findstr :3000 > nul
if %errorlevel% == 0 (
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
        echo Matando proceso %%a
        taskkill /PID %%a /F > nul 2>&1
    )
)

echo.
echo 🚀 Iniciando servidor backend...
echo URL: http://localhost:3000
echo CORS habilitado para: localhost:4200, localhost:4201, localhost:8100
echo.

node server.js

pause