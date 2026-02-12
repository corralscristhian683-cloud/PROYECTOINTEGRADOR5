@echo off
echo ========================================
echo INICIANDO SISTEMA COMPLETO
echo ========================================

echo.
echo 🔄 Matando procesos en puertos 3000 y 4200...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4200') do taskkill /PID %%a /F >nul 2>&1

echo.
echo 🚀 Iniciando Backend (Puerto 3000)...
cd back
start "Backend Server" cmd /k "npm run dev"

echo.
echo ⏳ Esperando 5 segundos para que inicie el backend...
timeout /t 5 /nobreak >nul

echo.
echo 🧪 Probando conexión al backend...
node test-login.js

echo.
echo 🌐 Iniciando Frontend (Puerto 4200)...
cd ..
start "Frontend Server" cmd /k "ng serve"

echo.
echo ✅ Sistema iniciado!
echo.
echo 📍 URLs:
echo   - Backend: http://localhost:3000
echo   - Frontend: http://localhost:4200
echo.
echo 🔑 Credenciales de prueba:
echo   - Admin SA: sa / 12345678
echo   - Usuario: carlos@email.com / carlos123
echo.
echo 💡 Presiona cualquier tecla para cerrar esta ventana...
pause >nul