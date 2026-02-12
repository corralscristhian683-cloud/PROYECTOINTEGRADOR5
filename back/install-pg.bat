@echo off
echo Instalando PostgreSQL driver (pg)...
echo.

cd /d "%~dp0"

echo Instalando pg...
npm install pg

echo.
echo Verificando instalacion...
npm list pg

echo.
echo Listo! Ahora puedes ejecutar: npm start
pause