@echo off
echo ========================================
echo INSTALANDO DEPENDENCIAS POSTGRESQL
echo ========================================

echo.
echo Desinstalando mssql...
call npm uninstall mssql

echo.
echo Instalando pg (PostgreSQL driver)...
call npm install pg@^8.11.3

echo.
echo Verificando instalacion...
call npm list pg

echo.
echo ========================================
echo INSTALACION COMPLETADA
echo ========================================
echo.
echo Ahora puedes ejecutar:
echo npm start
echo.
pause