@echo off
echo ========================================
echo   INICIANDO SISTEMA COMPLETO CON DOCKER
echo ========================================

echo.
echo 1. Verificando SQL Server local...
sc query MSSQLSERVER | find "RUNNING" >nul
if %errorlevel% neq 0 (
    echo ❌ SQL Server local no está corriendo
    echo Por favor inicie SQL Server en su máquina local
    echo El sistema necesita conectarse a su base de datos existente
    pause
    exit /b 1
) else (
    echo ✅ SQL Server local está corriendo
)

echo.
echo 2. Verificando conectividad a la base de datos...
sqlcmd -S localhost -U sa -P 12345678 -Q "SELECT name FROM sys.databases WHERE name = 'ProyectoI'" >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ No se puede conectar a la base de datos ProyectoI
    echo Verifique las credenciales: sa / 12345678
    echo Verifique que la base de datos ProyectoI exista
    pause
    exit /b 1
) else (
    echo ✅ Conexión a base de datos ProyectoI exitosa
)

echo.
echo 3. Deteniendo contenedores existentes...
docker-compose down

echo.
echo 4. Construyendo e iniciando servicios (sin base de datos)...
docker-compose up --build -d

echo.
echo 5. Esperando que los servicios estén listos...
timeout /t 15 >nul

echo.
echo 6. Verificando estado de los servicios...

echo Verificando backend...
docker-compose ps backend

echo Verificando frontend...
docker-compose ps frontend

echo.
echo 7. Probando conectividad...

echo Probando backend...
curl -s http://localhost:3000/api/health
if %errorlevel% neq 0 (
    echo ❌ Backend no responde
    echo Mostrando logs del backend:
    docker-compose logs backend
) else (
    echo ✅ Backend funcionando
)

echo.
echo Probando frontend...
curl -s http://localhost:8100 >nul
if %errorlevel% neq 0 (
    echo ❌ Frontend no responde
    echo Mostrando logs del frontend:
    docker-compose logs frontend
) else (
    echo ✅ Frontend funcionando
)

echo.
echo ========================================
echo   SISTEMA DOCKER INICIADO
echo ========================================
echo Base de datos: SQL Server local (localhost:1433)
echo Backend API: http://localhost:3000
echo Frontend: http://localhost:8100
echo Health check: http://localhost:3000/api/health
echo ========================================
echo.
echo IMPORTANTE: El sistema usa su SQL Server local
echo donde están todos sus datos existentes
echo.
echo Para ver logs en tiempo real:
echo docker-compose logs -f
echo.
echo Para detener el sistema:
echo docker-compose down
echo ========================================

pause