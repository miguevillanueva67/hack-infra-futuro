@echo off
rem MCP en vivo desde este computador. Doble clic para encender.
rem Para apagar: cerrar esta ventana y la ventana "MCP servidor".
cd /d "%~dp0"
echo Preparando la app, espera un momento...
call npm run build
if errorlevel 1 goto error
start "MCP servidor" cmd /k npm start -- -H 127.0.0.1 -p 3000
del "%TEMP%\tunel-mcp.log" 2>nul
echo.
echo Abajo aparecera una direccion que termina en trycloudflare.com
echo Comparte esa direccion agregando al final: /api/mcp?clave=LA_CLAVE
echo.
"%ProgramFiles(x86)%\cloudflared\cloudflared.exe" tunnel --url http://127.0.0.1:3000 --logfile "%TEMP%\tunel-mcp.log"
pause
exit /b 0
:error
echo Fallo la preparacion. Copia el error y pideselo a Claude.
pause
exit /b 1
