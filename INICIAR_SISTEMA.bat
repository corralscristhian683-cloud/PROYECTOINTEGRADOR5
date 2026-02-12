@echo off
echo ========================================
echo    INICIANDO SISTEMA AUTOCLEANPRO
echo ========================================

echo.
echo 1. Matando procesos anteriores...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM ng.exe >nul 2>&1

echo.
echo 2. Esperando 3 segundos...
timeout /t 3 /nobreak >nul

echo.
echo 3. Iniciando Backend (Puerto 3000)...
cd back
start "Backend-AutoCleanPro" cmd /k "echo Iniciando Backend... && node server.js"
cd ..

echo.
echo 4. Esperando 8 segundos para que inicie el backend...
timeout /t 8 /nobreak >nul

echo.
echo 5. Iniciando Frontend (Puerto 4200)...
echo IMPORTANTE: El frontend tardara 1-2 minutos en compilar
start "Frontend-AutoCleanPro" cmd /k "echo Compilando Angular... && ng serve --port 4200"

echo.
echo 6. Esperando 15 segundos para que inicie la compilacion...
timeout /t 15 /nobreak >nul

echo.
echo ========================================
echo    SISTEMA INICIANDOSE...
echo ========================================
echo.
echo Backend: http://localhost:3000 (LISTO)
echo Frontend: http://localhost:4200 (COMPILANDO...)
echo.
echo ESPERA 1-2 MINUTOS para que Angular termine de compilar
echo Veras el mensaje: "Local: http://localhost:4200/"
echo.
echo Login: sa / 12345678
echo.
echo Presiona cualquier tecla para continuar...
pause >nul