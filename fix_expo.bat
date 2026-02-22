@echo off
echo ========================================
echo Guardian AI - Fix Expo Errors
echo ========================================
echo.

echo [1/5] Stopping any running processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul
echo.

echo [2/5] Cleaning project...
if exist node_modules (
    echo Removing node_modules...
    rmdir /s /q node_modules
)
if exist package-lock.json (
    echo Removing package-lock.json...
    del package-lock.json
)
if exist yarn.lock (
    echo Removing yarn.lock...
    del yarn.lock
)
echo.

echo [3/5] Clearing npm cache...
npm cache clean --force
echo.

echo [4/5] Installing dependencies...
npm install
echo.

if %ERRORLEVEL% NEQ 0 (
    echo Installation failed! Trying with --legacy-peer-deps...
    npm install --legacy-peer-deps
    echo.
)

echo [5/5] Starting Expo with cleared cache...
echo.
echo ========================================
echo If successful, you should see:
echo - Metro bundler running
echo - QR code to scan
echo - Options to press 'a' for Android
echo ========================================
echo.

npx expo start --clear

pause
