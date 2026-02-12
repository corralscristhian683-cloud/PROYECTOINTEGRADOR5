@echo off
echo Iniciando backend en Docker...

REM Parar contenedores existentes
docker stop backend-container 2>nul
docker rm backend-container 2>nul

REM Construir imagen
echo Construyendo imagen Docker...
docker build -t backend ./back

REM Ejecutar contenedor con configuración correcta
echo Ejecutando contenedor...
docker run -d ^
  --name backend-container ^
  -p 3000:3000 ^
  --add-host=host.docker.internal:host-gateway ^
  -e DB_SERVER=host.docker.internal ^
  -e DB_PORT=1433 ^
  -e DB_DATABASE=ProyectoI ^
  -e DB_USER=sa ^
  -e DB_PASSWORD=ProyectoI123! ^
  -e DB_ENCRYPT=false ^
  -e DB_TRUST_SERVER_CERTIFICATE=true ^
  -e NODE_ENV=development ^
  -e PORT=3000 ^
  -e JWT_SECRET=proyectoi_jwt_secret_key_2024_super_secure ^
  -e CORS_ORIGIN=http://localhost:4200,http://localhost:4201,http://localhost:8100 ^
  backend

echo Backend iniciado en Docker
echo URL: http://localhost:3000
echo Health check: http://localhost:3000/api/health

REM Mostrar logs
timeout /t 3 >nul
echo Mostrando logs...
docker logs backend-container

pause