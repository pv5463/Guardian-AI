# Fix Expo Errors - Step by Step

## Error: Cannot find native module 'ExpoLinking'

This happens when Expo dependencies are missing or the cache is corrupted.

## Solution

### Step 1: Clean Everything

```bash
# Stop any running Metro bundler (Ctrl+C)

# Delete node_modules and lock files
rmdir /s /q node_modules
del package-lock.json
del yarn.lock

# Clear npm cache
npm cache clean --force

# Clear Expo cache
npx expo start --clear
```

### Step 2: Reinstall Dependencies

```bash
# Install all dependencies
npm install

# If you get errors, try:
npm install --legacy-peer-deps
```

### Step 3: Start Fresh

```bash
# Start with cleared cache
npx expo start --clear

# Or use the shortcut:
npm run reset
```

### Step 4: If Still Not Working

Try installing dependencies one by one:

```bash
npm install expo@~51.0.0
npm install expo-router@~3.5.0
npm install expo-linking@~6.3.0
npm install expo-constants@~16.0.0
npm install expo-status-bar@~1.12.0
npm install expo-sqlite@~14.0.0
npm install react-native-safe-area-context@4.10.0
npm install react-native-screens@~3.31.0
npm install react-native-svg@15.2.0
npm install react-native-gesture-handler@~2.16.0
npm install react-native-reanimated@~3.10.0
```

## Quick Fix Script (Windows)

Save this as `fix_expo.bat`:

```batch
@echo off
echo Cleaning project...
rmdir /s /q node_modules 2>nul
del package-lock.json 2>nul
del yarn.lock 2>nul

echo Clearing caches...
npm cache clean --force

echo Installing dependencies...
npm install

echo Starting Expo with cleared cache...
npx expo start --clear

pause
```

Then run:
```bash
fix_expo.bat
```

## Alternative: Start from Scratch

If nothing works, create a fresh Expo project:

```bash
# Create new project
npx create-expo-app guardian-ai-fresh --template blank-typescript

# Copy your source files
cd guardian-ai-fresh
# Copy: app/, components/, services/, android/ folders

# Install dependencies
npm install expo-router expo-sqlite react-native-svg

# Start
npx expo start
```

## Common Issues

### Issue: "Metro bundler won't start"

**Fix:**
```bash
# Kill any Node processes
taskkill /F /IM node.exe

# Start fresh
npx expo start --clear
```

### Issue: "Module not found"

**Fix:**
```bash
# Clear watchman cache (if installed)
watchman watch-del-all

# Clear Metro cache
npx expo start --clear
```

### Issue: "Android build fails"

**Fix:**
```bash
cd android
./gradlew clean
cd ..
npx expo run:android
```

## Verify Installation

After fixing, test with:

```bash
npx expo doctor
```

This will check for common issues.

## Expected Output

When working correctly, you should see:

```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press w │ open web

› Press r │ reload app
› Press m │ toggle menu
```

## Still Having Issues?

1. Check Node.js version: `node --version` (should be 18.x or 20.x)
2. Check npm version: `npm --version` (should be 9.x or 10.x)
3. Update Expo CLI: `npm install -g expo-cli`
4. Try on a different network (sometimes firewall blocks Metro)

## Last Resort: Use Expo Go App

If development build fails:

1. Install Expo Go app on your phone
2. Run: `npx expo start --tunnel`
3. Scan QR code with Expo Go
4. App will run without native modules (some features disabled)
