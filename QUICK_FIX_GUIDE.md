# Quick Fix Guide - Python Installation Errors

## Problem

You're getting a `KeyError: '__version__'` error when installing Python packages. This is caused by **Python 3.13 compatibility issues** with some packages.

## Solution

### Option 1: Use Python 3.11 (Recommended)

1. **Download Python 3.11.9:**
   - Go to: https://www.python.org/downloads/release/python-3119/
   - Download "Windows installer (64-bit)"
   - During installation, check "Add Python to PATH"

2. **Open NEW terminal (important!)** and verify:
   ```bash
   python --version
   # Should show: Python 3.11.9
   ```

3. **Navigate to backend folder:**
   ```bash
   cd "C:\Users\hp\Desktop\Guardian AI\backend"
   ```

4. **Run the quick start script:**
   ```bash
   quick_start.bat
   ```

   This will:
   - Create virtual environment
   - Install dependencies
   - Start the backend server

### Option 2: Manual Installation

If the script doesn't work, do it manually:

```bash
# 1. Create virtual environment
python -m venv venv

# 2. Activate it
venv\Scripts\activate.bat

# 3. Upgrade pip
python -m pip install --upgrade pip setuptools wheel

# 4. Install packages one by one
pip install fastapi==0.109.0
pip install "uvicorn[standard]==0.27.0"
pip install pydantic==2.5.3
pip install websockets==12.0

# 5. Start backend (without OCR for now)
python main.py
```

### Option 3: Use Docker (Easiest)

If Python installation keeps failing:

```bash
cd backend
docker build -t guardian-backend .
docker run -p 8000:8000 guardian-backend
```

## Testing Backend

Once backend is running, open a new terminal:

```bash
cd backend
python test_backend.py
```

You should see:
```
✅ Health check: {'status': 'healthy', 'service': 'Guardian AI Backend'}
✅ Safe URL: https://google.com
⚠️  Phishing URL: https://secure-verify-bank.top/login
```

## Common Errors & Fixes

### Error: "python is not recognized"

**Fix:** Add Python to PATH
1. Search "Environment Variables" in Windows
2. Edit "Path" variable
3. Add: `C:\Users\hp\AppData\Local\Programs\Python\Python311`
4. Restart terminal

### Error: "cannot activate virtual environment"

**Fix:** Change execution policy (PowerShell)
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then use:
```powershell
venv\Scripts\Activate.ps1
```

### Error: "Tesseract not found"

**Fix:** OCR features are optional. Backend will work without them.

To enable OCR later:
1. Download: https://github.com/UB-Mannheim/tesseract/wiki
2. Install to: `C:\Program Files\Tesseract-OCR`
3. Add to PATH
4. Run: `pip install pillow opencv-python-headless pytesseract numpy`

### Error: "Microsoft Visual C++ required"

**Fix:** Install build tools
1. Download: https://visualstudio.microsoft.com/visual-cpp-build-tools/
2. Install "Desktop development with C++"
3. Restart and try again

## Frontend (React Native)

The frontend doesn't have these issues. To start it:

```bash
# In project root (not backend folder)
npm install
npx expo start
```

## Verify Everything Works

1. **Backend running:** http://localhost:8000/health
2. **Frontend running:** Expo DevTools should open
3. **Test URL scan:** Enter a URL in the app

## Still Having Issues?

### Quick Workaround: Skip Backend for Now

The React Native app has local phishing detection that works without the backend:

1. Start only the frontend:
   ```bash
   npm install
   npx expo start
   ```

2. The app will use local SQLite for threat detection
3. Backend features (OCR, advanced ML) will be disabled
4. You can add the backend later

### Get Help

If you're still stuck:
1. Check Python version: `python --version`
2. Check pip version: `pip --version`
3. Share the full error message
4. Try Docker option instead

## Summary

**Fastest way to get started:**

```bash
# 1. Install Python 3.11 (not 3.13!)
# 2. Open NEW terminal
cd "C:\Users\hp\Desktop\Guardian AI\backend"
quick_start.bat

# 3. In another terminal, start frontend
cd "C:\Users\hp\Desktop\Guardian AI"
npm install
npx expo start
```

That's it! The app should now work with full backend support.
