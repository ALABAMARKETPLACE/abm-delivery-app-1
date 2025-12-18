# Quick Build & Test Guide - Google Sign-In Fix

## 🚀 Build & Deploy Steps

### Option 1: Using EAS Build (Recommended for Production)

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Clear cache and rebuild (to ensure new app.json config is applied)
eas build --platform android --clear-cache

# This will:
# 1. Upload code to EAS servers
# 2. Compile APK with latest app.json config
# 3. Show download link when complete
# 4. APK will include: INTERNET permission + googleSignIn config

# Once built, download APK and install on device
adb install path/to/downloaded.apk
```

**Time**: ~10-15 minutes  
**Benefits**: Ensures app.json changes applied, uses release build settings

### Option 2: Local Build with Expo Go (Quick Testing)

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Start dev server
npm run start

# In terminal:
# Press 'a' to open in Android emulator
# Or scan QR code with Expo Go app on device
```

**Time**: ~2-3 minutes  
**Benefits**: Faster iteration, immediate feedback  
**Caveat**: Emulator doesn't fully test Google Play Services integration

### Option 3: Local APK Build (Physical Device)

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Build debug APK locally
npx expo run:android

# This will:
# 1. Build APK with current app.json
# 2. Install directly on connected device
# 3. Apply INTERNET permission + googleSignIn config

# Requires: Android SDK installed, device connected via USB
```

**Time**: ~5-8 minutes  
**Benefits**: Tests actual APK behavior, includes all permissions

---

## ✅ Verification Checklist

### Pre-Build

- [ ] app.json has INTERNET permission in android.permissions array
- [ ] app.json has googleSignIn.certificateHash configured
- [ ] No compilation errors: `npm run lint`
- [ ] TypeScript checks pass: `npx tsc --noEmit`
- [ ] .env has EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID set

### Post-Build (Before Testing)

- [ ] APK successfully created/downloaded
- [ ] APK installed on test device
- [ ] No installation errors
- [ ] App launches without crashing

### During Testing

- [ ] Open app and navigate to login screen
- [ ] Verify Google button renders correctly
- [ ] Tap Google Sign-In button
- [ ] Console should show: "🔐 Attempting Google Sign-In (Attempt 1/3)..."
- [ ] Monitor logs for NETWORK_ERROR or success

### Success Indicators

```
✅ Expected output on success:
🔐 Attempting Google Sign-In (Attempt 1/3)...
✅ Google Play Services available
⏱️ Starting Google Sign-In with 10s timeout...
✅ Google device authentication successful: { email: user@gmail.com, ... }
✅ Device auth succeeded, contacting backend...
✅ Response 201: /auth/google
✅ Google Sign-In complete. Authenticated as: { email: user@gmail.com, role: driver }
🚀 Google Sign-In successful. User navigating to: /driver-dashboard
```

### Failure Indicators & Fixes

| Log Output                         | Issue                     | Fix                                    |
| ---------------------------------- | ------------------------- | -------------------------------------- |
| ❌ NETWORK_ERROR on all 3 attempts | Device can't reach Google | Check WiFi, Update Play Services       |
| ❌ PLAY_SERVICES_UNAVAILABLE       | Play Services missing     | Install/Update Google Play Services    |
| ❌ timeout (>10s)                  | Slow network              | Move closer to WiFi router             |
| ❌ 401/403 from backend            | Invalid token             | Check EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID |
| ❌ CANCELLED                       | User tapped cancel        | Normal - try again                     |

---

## 📊 Current Configuration Status

### ✅ Files Updated (This Session)

**1. app.json - Android Configuration**

```json
"permissions": [
  "INTERNET",  // ← NEW: Critical for network requests
  "android.permission.INTERNET"  // ← NEW: Explicit Android permission
],
"config": {
  "googleSignIn": {  // ← NEW: Google OAuth config
    "certificateHash": "5E8F16062EA3CD2C4A0D54787BA6F38CABF625"
  }
}
```

**2. hooks/useAuth.ts**

- ✅ 3-attempt retry logic (exponential backoff 1s, 2s)
- ✅ Network error detection
- ✅ Play Services availability check
- ✅ Diagnostic error messages

**3. app/login-old-commented.tsx**

- ✅ Error categorization (network vs auth)
- ✅ Context-aware error titles
- ✅ Retry button on errors
- ✅ Better user guidance

**4. src/services/google-auth.service.ts**

- ✅ 10-second timeout protection
- ✅ Play Services health check
- ✅ Detailed error logging
- ✅ Network error categorization

### 🔧 Build Configuration

```
App Package: com.marketplace.deliveryapp
Min SDK: Android 6.0+
Google Web Client ID: 10443314472-uvp6p11g0pc30il6s13moj4ktooklsp4.apps.googleusercontent.com
SHA1 Hash: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
Backend API: https://{backend}/api/v1/auth/google
```

---

## 🧪 Testing Matrix

### Test Scenarios (In Priority Order)

**Test 1: Fresh Device + WiFi + Updated Play Services**

```
Expected Result: Google Sign-In succeeds immediately (Attempt 1/3)
If Fail: See Troubleshooting section below
```

**Test 2: Same Device + Mobile Data Only**

```
Expected Result: Google Sign-In succeeds (may take slightly longer)
If Fail: Network connectivity issue, not app issue
```

**Test 3: Slow Network (Throttled)**

```
Expected Result: Either succeeds or shows helpful error message
If Fail: May need longer timeout (currently 10s)
```

**Test 4: VPN Enabled**

```
Expected Result: Either works or shows helpful error message
If Fail: VPN blocking Google auth - user must disable VPN
```

**Test 5: Airplane Mode On**

```
Expected Result: Immediate "Connection Issue" error
Expected Behavior: User should see error and enable WiFi/mobile data
```

---

## 🔍 Troubleshooting During Build/Test

### Build Fails with Android Errors

```bash
# Clear all caches
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Try building again
eas build --platform android --clear-cache
```

### APK Won't Install

```bash
# Check if device has enough space
adb shell df /data

# Uninstall old version first
adb uninstall com.marketplace.deliveryapp

# Then install new APK
adb install app.apk
```

### App Crashes on Launch

```bash
# Check Android logs
adb logcat | grep -i "crash\|error" | tail -20

# If permissions error, check if permissions granted:
adb shell pm list permissions | grep INTERNET
```

### Google Sign-In Still Shows NETWORK_ERROR After Fix

```bash
# Verify INTERNET permission is present
adb shell getpermissions | grep INTERNET

# Check device can reach Google
adb shell ping accounts.google.com

# Verify Play Services version
adb shell getprop com.google.android.gms.version_gms

# Should be 24.x or higher
```

---

## 📝 Test Report Template

When testing, record:

```
Device Info:
- Brand/Model: ___________
- Android Version: ________
- Play Services Version: __________

Network:
- Connection Type: WiFi / Mobile Data / Both
- Speed: __________ Mbps

Test Results:
- Build successful: Yes / No
- APK installed: Yes / No
- App launched: Yes / No
- Google button visible: Yes / No
- Google Sign-In completed: Yes / No

Logs (if failed):
[Paste relevant console output]

Error Message (if any):
[Paste error text]

Screenshot:
[Attach screenshot of error]
```

---

## 🎯 Expected Outcome

After following this guide:

1. **App.json configuration applied** ✅
   - INTERNET permission enabled
   - googleSignIn certificate configured
2. **APK rebuilt and installed** ✅
   - New configuration active on device
   - All permissions properly set

3. **Google Sign-In works** ✅
   - Device authenticates with Google
   - Backend verifies token
   - User logged in and navigated to dashboard

4. **Fallback handling** ✅
   - If Google fails, user sees helpful error
   - Retry button available
   - Email/password auth still works

---

## ⚡ Quick Commands Reference

```bash
# Start app in dev mode
npm run start

# Build debug APK
npx expo run:android

# Build with EAS
eas build --platform android --clear-cache

# Check logs
adb logcat | grep "GoogleSignIn"

# Verify permissions
adb shell pm list permissions | grep INTERNET

# Check network
adb shell ping google.com
```

---

**Status**: Ready for Build & Test  
**Last Updated**: December 15, 2025  
**Next Step**: Run Option 1 (EAS Build) or Option 3 (Local Build) above
