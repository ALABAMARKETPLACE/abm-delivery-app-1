# Google Play Services NETWORK_ERROR - Troubleshooting Guide

**Status**: 🔧 Diagnostics & Recovery in Progress  
**Date**: December 15, 2025  
**Issue**: Google Sign-In returns NETWORK_ERROR on device auth level

---

## Problem Summary

The device can complete Google device authentication ~3 times, but each time Google Play Services returns `NETWORK_ERROR`. The app **successfully retries** (exponential backoff working), but the underlying issue is that the device cannot reach Google's servers.

**Console Output**:

```
🔐 Attempting Google Sign-In (Attempt 1/3)...
❌ Google Sign-In error: [com.google.android.gms.common.api.ApiException: NETWORK_ERROR]
🔄 Retrying in 1000ms (1/2)...
❌ Google device auth error: Network connection failed
✅ Backend is reachable
```

**Analysis**: The backend is reachable, but Google Play Services on the device cannot connect to Google's authentication servers.

---

## Root Causes (In Order of Likelihood)

### 1. **Google Play Services Not Properly Initialized** (Most Likely)

- Google Play Services is outdated
- Google Play Services is disabled
- Device lacks required network connectivity to Google servers

### 2. **Network Configuration Issues**

- VPN interfering with Google connections
- Firewall blocking Google domains
- Network DNS not resolving Google URLs
- Proxy misconfiguration

### 3. **Android Configuration Mismatch**

- SHA1 fingerprint not matching Google Cloud Console
- Package name mismatch
- Google OAuth credentials not properly configured for this device

### 4. **Device-Specific Issues**

- Device is in Airplane Mode
- WiFi/Mobile data disabled
- Device time/date incorrect (affects SSL certificate validation)

---

## Immediate Fixes to Try

### Fix 1: Update Google Play Services

**On Test Device:**

1. Open **Play Store** app
2. Search for "Google Play Services"
3. Tap **Update** button
4. Wait for update to complete
5. Restart device: Hold power button → Restart

**Why**: Google Play Services handles OAuth. Outdated version can't reach Google servers.

### Fix 2: Clear Google Play Services Cache

**On Test Device:**

1. Settings → Apps → Google Play Services
2. Tap "Storage" → "Clear Cache"
3. **Don't** clear data (will require re-authentication)
4. Restart device

**Why**: Cached configuration might be corrupted.

### Fix 3: Check Network Connectivity

**On Test Device:**

1. Open Chrome browser
2. Navigate to `https://accounts.google.com`
3. Should see Google login page
4. If blank/error → Network issue

**Why**: Device must be able to reach Google's servers. This tests connectivity.

### Fix 4: Check Device Date/Time

**On Test Device:**

1. Settings → Date & Time
2. Ensure "Set automatically" is **ON**
3. Check time is within ±5 minutes of actual time
4. If wrong, manually correct it

**Why**: SSL certificates use timestamps. Wrong time = certificate validation fails.

### Fix 5: Disable VPN (If Applicable)

**On Test Device:**

1. Settings → Network → VPN
2. Disable any active VPN
3. Try Google Sign-In again

**Why**: VPNs sometimes block Google authentication servers.

### Fix 6: Update App Build

**On Developer Machine:**

```bash
cd abm-delivery-app
eas build --platform android --clear-cache
# Or rebuild on device from source
npm run start
```

**Why**: App.json now includes proper Android Google Sign-In configuration (added in this fix).

---

## Code Changes Applied (This Session)

### 1. **app.json - Android Configuration**

✅ Added Google Sign-In certificate hash:

```json
"config": {
  "googleSignIn": {
    "certificateHash": "5E8F16062EA3CD2C4A0D54787BA6F38CABF625"
  }
}
```

✅ Added INTERNET permission to manifest:

```json
"permissions": [
  "INTERNET",
  "android.permission.INTERNET"
]
```

### 2. **hooks/useAuth.ts - Enhanced Diagnostics**

✅ Added detailed error code logging
✅ Added Play Services detection
✅ Improved error messages with troubleshooting steps
✅ Better error categorization

### 3. **app/login-old-commented.tsx - Better Error UX**

✅ Network-specific error titles ("Connection Issue" vs "Sign-In Failed")
✅ Better diagnostic messages in alerts
✅ Guidance for users to check WiFi/Play Services

### 4. **src/services/google-auth.service.ts - Network Diagnostics**

✅ Added explicit Play Services check
✅ Detailed logging of each step
✅ Better error parsing

---

## Testing Checklist

### Test 1: Verify Google Play Services is Updated

```
On Device: Settings → Apps → Google Play Services
Expected: Version 24.x or higher
If lower: Tap Update → Wait for completion
```

### Test 2: Test Google Connectivity

```
On Device: Open Chrome → Go to accounts.google.com
Expected: See Google login page
If blank/error: Network issue (check WiFi)
```

### Test 3: Rebuild App with New Configuration

```bash
# On Developer Machine
eas build --platform android --clear-cache
# Install APK on device
# Try Google Sign-In again
```

### Test 4: Check Network Speed

```
On Device: Open speedtest.net
Expected: >5 Mbps download, <50ms latency
If slow: Move closer to WiFi router or use mobile data
```

### Test 5: Monitor Console Logs

```
Expected success sequence:
🔐 Attempting Google Sign-In (Attempt 1/3)...
✅ Google Play Services available
⏱️ Starting Google Sign-In with 10s timeout...
✅ Google device authentication successful: { email: ..., name: ... }
✅ Device auth succeeded, contacting backend...
✅ Response 201: /auth/google
✅ Google Sign-In complete. Authenticated as: { email: ..., role: driver }
🚀 Google Sign-In successful. User navigating to: /driver-dashboard
```

---

## Long-Term Fixes

### For Development Team:

1. **Use Official Credentials**
   - Go to: https://console.cloud.google.com/apis/credentials
   - Create OAuth 2.0 credential for Android
   - Add device's SHA1 fingerprint
   - Download JSON file
   - Match credentials in `.env`

2. **Test on Multiple Devices**
   - Test on fresh device with Google Play Services updated
   - Test on device with old Android version
   - Test on device with poor network
   - Test with VPN enabled (should work or fail gracefully)

3. **Add Fallback Authentication**
   - Email/Password auth (already implemented)
   - Consider adding email verification link as fallback
   - Document user flow when Google Sign-In fails

4. **Monitor Production**
   - Track Google Sign-In failure rates
   - Correlate with Google Play Services version
   - Track geographic regions with issues
   - Alert on unusual error patterns

---

## Configuration Reference

### Current Setup

```
App Package: com.marketplace.deliveryapp
Google Web Client ID: 10443314472-uvp6p11g0pc30il6s13moj4ktooklsp4.apps.googleusercontent.com
Android SHA1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
Auth Endpoint: https://{backend}/api/v1/auth/google
Timeout (Device): 10 seconds
Timeout (Backend): 15 seconds
Max Retries: 2
```

### Google Cloud Console Setup

1. Go to: https://console.cloud.google.com
2. Select Project: "ABM Delivery App"
3. APIs & Services → Credentials
4. Find: OAuth 2.0 Client ID (Android)
5. SHA1 Fingerprint should match: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`

### Verify Configuration

```bash
# Get SHA1 of debug/release key
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
# Should output: SHA1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
```

---

## Error Messages & What They Mean

| Error                           | Cause                             | Fix                                |
| ------------------------------- | --------------------------------- | ---------------------------------- |
| **NETWORK_ERROR**               | Device can't reach Google servers | Update Play Services, check WiFi   |
| **CANCELLED**                   | User tapped "Cancel" button       | Normal - user choice               |
| **PLAY_SERVICES_UNAVAILABLE**   | Play Services missing/outdated    | Update Google Play Services        |
| **timeout**                     | Request took >10s                 | Slow network - move closer to WiFi |
| **Cannot reach Google servers** | Network/firewall issue            | Check WiFi, disable VPN            |

---

## Next Steps

1. **Immediate**: Run Fix 1-5 on test device
2. **Short-term**: Rebuild app with new app.json config
3. **Medium-term**: Test on multiple devices
4. **Long-term**: Add email/password fallback auth if needed

---

## Support

If issue persists after trying all fixes above:

1. **Check device logs**:
   - `adb logcat | grep "GoogleSignIn\|Play Services"`

2. **Verify credentials**:
   - `.env` has correct `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
   - Google Cloud Console has device's SHA1 registered

3. **Test network directly**:
   - Can device reach `accounts.google.com`?
   - Can device reach backend API?

4. **Check Google Cloud Console**:
   - Is OAuth credential properly configured?
   - Is Android app added to credential?
   - Is SHA1 fingerprint correct?

---

**Last Updated**: December 15, 2025  
**Status**: 🟡 Investigating  
**Next Action**: Try Fix 1-5 on device
