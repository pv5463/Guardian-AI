@echo off
echo ========================================
echo Guardian AI Backend - Quick Start
echo ========================================
echo.

REM Check Python version
python --version
echo.

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
echo.

REM Upgrade pip
echo Upgrading pip...
python -m pip install --upgrade pip setuptools wheel
echo.

REM Install minimal requirements first
echo Installing minimal requirements...
pip install fastapi==0.109.0 uvicorn[standard]==0.27.0 pydantic==2.5.3 websockets==12.0
echo.

REM Check if Tesseract is installed
where tesseract >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Tesseract found! Installing full requirements...
    pip install -r requirements.txt
) else (
    echo.
    echo WARNING: Tesseract OCR not found!
    echo OCR features will be disabled.
    echo.
    echo To enable OCR:
    echo 1. Download Tesseract: https://github.com/UB-Mannheim/tesseract/wiki
    echo 2. Install to: C:\Program Files\Tesseract-OCR
    echo 3. Add to PATH
    echo 4. Run this script again
    echo.
    echo Installing minimal requirements only...
    pip install -r requirements-minimal.txt
)

echo.
echo ========================================
echo Starting Guardian AI Backend...
echo ========================================
echo.
echo Server will be available at: http://localhost:8000
echo Press Ctrl+C to stop
echo.

python main.py

pause
