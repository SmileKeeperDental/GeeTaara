@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js 24 before opening this file. & pause & exit /b 1)
node -e "require('node:sqlite')" >nul 2>nul || (echo This version of Node.js does not support SQLite. Please install Node.js 24. & pause & exit /b 1)
echo GEETAARA - Local order dashboard
echo Use the same password below and in your browser. Keep this window open.
powershell.exe -NoProfile -Command "$env:OPEN_LOCAL_ADMIN='1'; $env:SHOP_ORIGIN='http://127.0.0.1:3000'; $env:PORT='3000'; $env:HOST='127.0.0.1'; $env:DATA_DIR=Join-Path $env:LOCALAPPDATA 'GeeTaaraStore'; $s=Read-Host 'Enter the private admin password for this local session' -AsSecureString; $env:ADMIN_PASSWORD=[System.Net.NetworkCredential]::new('', $s).Password; if ($env:ADMIN_PASSWORD.Length -lt 16) { Write-Host 'Use at least 16 characters. Reopen this launcher to try again.'; exit 1 }; Write-Host 'Shop http://127.0.0.1:3000 and admin http://127.0.0.1:3000/admin'; node server.cjs"
pause
