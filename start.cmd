@echo off
setlocal
cd /d "%~dp0"
if errorlevel 1 goto fail
if /i "%~1"=="backend" goto backend
if /i "%~1"=="frontend" goto frontend

title CheckWise Launcher
echo ===========================================
echo             CheckWise Launcher
echo ===========================================
echo.

if not exist "backend\gradle\wrapper\gradle-wrapper.jar" goto missing
if not exist "backend\gradlew.bat" goto missing
if not exist "frontend\package.json" goto missing

if defined JAVA_HOME (
    if not exist "%JAVA_HOME%\bin\java.exe" (
        echo [ERROR] JAVA_HOME does not point to a valid JDK.
        goto fail
    )
) else (
    where java.exe >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] Install JDK 20 and set JAVA_HOME or add Java to PATH.
        goto fail
    )
)
where node.exe >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Install Node.js 20 or newer.
    goto fail
)
where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is missing. Reinstall Node.js with npm.
    goto fail
)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)"
if errorlevel 1 (
    echo [ERROR] Node.js 20 or newer is required.
    goto fail
)

if not exist "backend\.env" copy "backend\.env.example" "backend\.env" >nul
if not exist "frontend\.env" copy "frontend\.env.example" "frontend\.env" >nul

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\check-config.ps1"
if errorlevel 1 goto fail

echo.
echo [INFO] Launching backend and frontend in separate windows.
echo [INFO] First-time dependency downloads may take several minutes.
echo [INFO] Frontend: http://localhost:3000
echo [INFO] Backend:  http://localhost:8080
start "CheckWise Backend" "%ComSpec%" /k call start.cmd backend
start "CheckWise Frontend" "%ComSpec%" /k call start.cmd frontend
exit /b 0

:backend
title CheckWise Backend
cd /d "%~dp0backend"
echo Starting Spring Boot backend...
echo Keep this window open while using CheckWise.
call gradlew.bat bootRun
if errorlevel 1 goto fail
exit /b 0

:frontend
title CheckWise Frontend
cd /d "%~dp0frontend"
if not exist "node_modules\.bin\react-scripts.cmd" (
    echo Installing frontend dependencies...
    call npm.cmd install
    if errorlevel 1 goto fail
)
echo Starting React frontend...
echo Keep this window open while using CheckWise.
set "PORT=3000"
call npm.cmd start
if errorlevel 1 goto fail
exit /b 0

:missing
echo [ERROR] Project files are missing. Extract the entire CheckWise ZIP first.
:fail
echo.
echo Check the message above and README.md in the project folder.
pause
exit /b 1
.\start.cmd