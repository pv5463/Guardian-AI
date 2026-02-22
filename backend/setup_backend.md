# Backend Setup Guide

## Prerequisites

1. **Python 3.9 - 3.11** (Python 3.13 has compatibility issues with some packages)
2. **Tesseract OCR**
3. **PostgreSQL** (optional, for threat logging)

## Installation Steps

### Step 1: Check Python Version

```bash
python --version
```

If you have Python 3.13, you need to install Python 3.11 or 3.10 instead.

**Download Python 3.11:**
- Windows: https://www.python.org/downloads/release/python-3119/
- Install and make sure to check "Add Python to PATH"

### Step 2: Create Virtual Environment

```bash
cd backend

# Create virtual environment with Python 3.11
py -3.11 -m venv venv

# Activate virtual environment
# Windows CMD:
venv\Scripts\activate.bat

# Windows PowerShell:
venv\Scripts\Activate.ps1

# If you get execution policy error in PowerShell:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Step 3: Upgrade pip

```bash
python -m pip install --upgrade pip setuptools wheel
```

### Step 4: Install Tesseract OCR

**Windows:**
1. Download installer: https://github.com/UB-Mannheim/tesseract/wiki
2. Install to default location: `C:\Program Files\Tesseract-OCR`
3. Add to PATH:
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add: `C:\Program Files\Tesseract-OCR`

**Verify installation:**
```bash
tesseract --version
```

### Step 5: Install Python Dependencies

```bash
# Install packages one by one to identify issues
pip install fastapi==0.109.0
pip install uvicorn[standard]==0.27.0
pip install python-multipart==0.0.9
pip install pydantic==2.5.3
pip install pillow==10.2.0
pip install opencv-python-headless==4.9.0.80
pip install pytesseract==0.3.10
pip install numpy==1.26.4
pip install websockets==12.0
pip install sqlalchemy==2.0.25
pip install psycopg2-binary==2.9.9

# Or install all at once:
pip install -r requirements.txt
```

### Step 6: Test Installation

```bash
python -c "import cv2; import pytesseract; import fastapi; print('All imports successful!')"
```

### Step 7: Run Backend

```bash
python main.py
```

The server should start at: http://localhost:8000

## Troubleshooting

### Error: "KeyError: '__version__'"

This is caused by Python 3.13 compatibility issues. Solution:
1. Uninstall Python 3.13
2. Install Python 3.11
3. Recreate virtual environment with Python 3.11

### Error: "opencv-python" build fails

Solution: Use `opencv-python-headless` instead (already in requirements.txt)

### Error: "pytesseract not found"

Solution:
1. Install Tesseract OCR (see Step 4)
2. Add to PATH
3. Restart terminal

### Error: "psycopg2" build fails

Solution: Use `psycopg2-binary` instead (already in requirements.txt)

### Error: "Microsoft Visual C++ required"

Solution:
1. Download: https://visualstudio.microsoft.com/visual-cpp-build-tools/
2. Install "Desktop development with C++"
3. Restart and try again

## Alternative: Use Docker

If you continue having issues, use Docker instead:

```bash
cd backend
docker build -t guardian-backend .
docker run -p 8000:8000 guardian-backend
```

## Verify Backend is Working

```bash
# Test health endpoint
curl http://localhost:8000/health

# Expected response:
# {"status":"healthy","service":"Guardian AI Backend"}
```

## Next Steps

Once backend is running:
1. Start the React Native app: `npm start`
2. Update API endpoint in app if needed
3. Test with sample URLs
