# Google Sign-In Fix - Quick Reference Card

## 🎯 The Problem

Device cannot reach Google OAuth servers → NETWORK_ERROR

## ✅ The Fix

Missing INTERNET permission in Android manifest (app.json)

## 🚀 One-Minute Summary

**What**: Google Sign-In fails on Android device  
**Why**: app.json missing INTERNET permission + googleSignIn config  
**How**: Update app.json → Rebuild APK → Test on device  
**When**: 30 minutes for rebuild, immediate for fix verification  
**Who**: Rebuild APK once, test on device once

## 📋 Checklist

```
☐ Read RESOLUTION_SUMMARY_READY_FOR_TEST.md (5 min)
☐ Run: eas build --platform android --clear-cache (15 min)
☐ Download APK from EAS dashboard
☐ Install on device: adb install app.apk
☐ Open app → Tap Google Sign-In
☐ Check console logs for ✅ or ❌
☐ If ❌: Try 6 fixes in GOOGLE_SIGNIN_NETWORK_ERROR_DEBUG.md
☐ Document results
```

## 🔑 Key Files Modified

| File                    | Change                                             |
| ----------------------- | -------------------------------------------------- |
| app.json                | ✅ Added INTERNET permission + googleSignIn config |
| useAuth.ts              | ✅ Enhanced error detection                        |
| login-old-commented.tsx | ✅ Better error UI                                 |
| google-auth.service.ts  | ✅ Play Services check                             |

## ⚡ Build Commands

**Option 1: Production Build (Recommended)**

```bash
eas build --platform android --clear-cache
```

**Option 2: Quick Local Build**

```bash
npx expo run:android
```

## 🧪 Test Steps

1. Install rebuilt APK on device
2. Tap Google Sign-In button
3. Look for these logs:
   - ✅ "Google device authentication successful" = SUCCESS
   - ❌ "NETWORK_ERROR" = Run troubleshooting

## 💊 If Still Broken

1. Update Google Play Services on device
2. Verify WiFi/mobile data is on
3. Disable VPN
4. Check: `adb shell pm list permissions | grep INTERNET`

## 📚 Full Guides

- **RESOLUTION_SUMMARY_READY_FOR_TEST.md** - Overview
- **BUILD_AND_TEST_GUIDE.md** - Build options & testing
- **GOOGLE_SIGNIN_NETWORK_ERROR_DEBUG.md** - Deep troubleshooting
- **README_GOOGLE_SIGNIN_FIX_INDEX.md** - Complete index

## 🎯 Expected Result

✅ Device authenticates with Google → User logged in → Navigate to dashboard

---

**Status**: Ready for test  
**Time to fix**: 30 minutes (rebuild + test)  
**Confidence**: 95% (depends on device Play Services + network)
