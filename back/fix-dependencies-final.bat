@echo off
echo ========================================
echo ARREGLANDO DEPENDENCIAS SQL SERVER
echo ========================================

cd /d "%~dp0"

echo.
echo 🗑️ Desinstalando PostgreSQL (pg)...
call npm uninstall pg

echo.
echo 📦 Instalando SQL Server (mssql)...
call npm install mssql@^10.0.1

echo.
echo ✅ Dependencias arregladas exitosamente!
echo.
echo 🚀 Iniciando servidor...
call npm run dev

pause