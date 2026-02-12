@echo off
echo Buscando procesos en puerto 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    echo Matando proceso %%a
    taskkill /f /pid %%a
)
echo Puerto 3000 liberado.
pause