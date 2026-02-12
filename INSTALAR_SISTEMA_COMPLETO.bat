@echo off
echo ========================================
echo INSTALACION COMPLETA DEL SISTEMA
echo ========================================

cd /d "%~dp0"

echo.
echo PASO 1: Instalando dependencias del backend...
cd back

echo Verificando si mssql esta instalado...
npm list mssql >nul 2>&1
if errorlevel 1 (
    echo Instalando SQL Server driver...
    npm install mssql
) else (
    echo SQL Server driver ya esta instalado.
)

echo.
echo Instalando todas las dependencias del backend...
npm install

cd ..

echo.
echo PASO 2: Instalando dependencias del frontend...
npm install

echo.
echo ========================================
echo INSTALACION COMPLETADA
echo ========================================
echo.
echo PROXIMOS PASOS:
echo.
echo 1. Asegurate de que SQL Server esté ejecutándose
echo 2. Crea la base de datos: 'ProyectoI'
echo 3. Ejecuta los scripts SQL:
echo    - database_script.sql
echo    - database_extensions.sql
echo.
echo 4. Para iniciar el backend:
echo    cd back
echo    npm start
echo.
echo 5. Para iniciar el frontend (en otra terminal):
echo    ionic serve
echo.
pause