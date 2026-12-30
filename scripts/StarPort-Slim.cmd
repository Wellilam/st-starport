@echo off
setlocal
chcp 65001 >nul
where node >nul 2>&1
if errorlevel 1 (
    echo Node.js was not found. Run this on the SillyTavern host with Node.js installed.
    pause
    exit /b 1
)
node "%~dp0slim-starport.mjs" "%~1"
set "result=%errorlevel%"
pause
exit /b %result%
