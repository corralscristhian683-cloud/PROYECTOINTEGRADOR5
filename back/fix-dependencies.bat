@echo off
echo ========================================
echo CORRIGIENDO DEPENDENCIAS DEL BACKEND
echo ========================================

echo.
echo Deteniendo cualquier proceso de Node.js...
taskkill /f /im node.exe 2>nul
taskkill /f /im nodemon.exe 2>nul

echo.
echo Eliminando node_modules y package-lock.json...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo.
echo Desinstalando mssql (SQL Server)...
call npm uninstall mssql

echo.
echo Instalando dependencias de PostgreSQL...
call npm install pg@8.11.3

echo.
echo Instalando todas las dependencias...
call npm install

echo.
echo Verificando instalacion de pg...
call npm list pg

echo.
echo ========================================
echo DEPENDENCIAS CORREGIDAS
echo ========================================
echo.
echo Ahora puedes ejecutar:
echo npm start
echo o
echo npm run dev
echo.
pause