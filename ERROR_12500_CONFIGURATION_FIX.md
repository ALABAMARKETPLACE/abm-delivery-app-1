# Error Code 12500 - Non-Recoverable Sign-In Failure

**Status**: 🔴 Configuration Mismatch Detected  
**Error**: `com.google.android.gms.common.api.ApiException: A non-recoverable sign in failure occurred [12500]`  
**Root Cause**: App configuration doesn't match Google Cloud Console setup  
**Severity**: Critical - Blocks all Google Sign-In attempts

---

## What This Error Means

Error code 12500 from Google Play Services indicates that the app tried to authenticate with Google, but **Google rejected the credentials because your app's configuration doesn't match the settings in Google Cloud Console**.

This is **NOT a network error** - it's a **configuration mismatch**.

---

## Root Causes (In Order of Likelihood)

### 1. **SHA1 Certificate Hash Mismatch** (Most Likely)

- App.json has: `5E8F16062EA3CD2C4A0D54787BA6F38CABF625`
- Google Cloud Console expects: Different SHA1
- **Fix**: Update Google Cloud Console with correct SHA1

### 2. **Package Name Mismatch**

- App.json has: `com.marketplace.deliveryapp`
- Google Cloud Console expects: Different package name
- **Fix**: Update app.json or Google Cloud Console to match

### 3. **OAuth Credential Not Registered for Android**

- OAuth 2.0 credential created for web only
- Android app not added to credential
- **Fix**: Add Android as authorized platform in Google Cloud Console

### 4. **Old/Outdated OAuth Credentials**

- Using expired or deleted credentials
- Credentials removed from Google Cloud Console
- **Fix**: Create new OAuth 2.0 credential for Android

### 5. **Release vs Debug Build Mismatch**

- Debug SHA1: `5E8F16062EA3CD2C4A0D54787BA6F38CABF625`
- Release SHA1: Different (need different configuration)
- **Fix**: Add both SHA1 hashes to Google Cloud Console

---

## Immediate Fixes to Try

### Fix 1: Verify Current SHA1 in App

```bash
# Get the SHA1 of your debug signing key
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

# Look for: SHA1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
```

### Fix 2: Get SHA1 from Running App

```bash
# While app is running, get actual SHA1
adb shell pm dump com.marketplace.deliveryapp | grep -i "sha1\|signatures"
```

### Fix 3: Add SHA1 to Google Cloud Console

1. Go to: https://console.cloud.google.com
2. Select Project: "ABM Delivery App"
3. APIs & Services → Credentials
4. Find: OAuth 2.0 Client ID (Android)
5. Click to edit
6. Add SHA1 fingerprint: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
7. Save

### Fix 4: Verify Package Name Matches

```bash
# Check app.json
cat app.json | grep -A 5 '"android"'

# Should show: "package": "com.marketplace.deliveryapp"

# Verify in Google Cloud Console:
# OAuth credential → Android section → Package name should match
```

### Fix 5: Verify OAuth Credential Configuration

**In Google Cloud Console:**

1. Go to: APIs & Services → Credentials
2. Click on: OAuth 2.0 Client ID (Android)
3. Verify:
   - ✅ Package name: `com.marketplace.deliveryapp`
   - ✅ SHA1 certificate hash: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
   - ✅ Android app is listed (not just web)

If missing or incorrect, edit and update it.

---

## Step-by-Step Configuration Fix

### Step 1: Get Your Debug SHA1

```bash
keytool -list -v -keystore ~/.android/debug.keystore \
  -alias androiddebugkey \
  -storepass android \
  -keypass android | grep SHA1
```

**Expected Output:**

```
SHA1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
```

### Step 2: Copy the SHA1

- Remove colons: `5E8F16062EA3CD2C4A0D54787BA6F38CABF625`
- (This matches app.json already)

### Step 3: Update Google Cloud Console

**Go to:**

- https://console.cloud.google.com/apis/credentials

**Find Your OAuth Credential:**

- Look for "OAuth 2.0 Client ID" type "Web application"

**Edit It:**

- Click the pencil icon to edit
- Look for "Authorized JavaScript origins" and "Authorized redirect URIs"
- These should be for WEB, not Android

**Find Android Credential:**

- If no Android OAuth credential exists, create one:
  1. Click "Create Credentials" → "OAuth 2.0 Client ID"
  2. Choose: "Android"
  3. Enter:
     - Package name: `com.marketplace.deliveryapp`
     - SHA-1: `5E8F16062EA3CD2C4A0D54787BA6F38CABF625` (with colons)
  4. Create

### Step 4: Get New Web Client ID (if needed)

- If you created Android credential, get the **Web OAuth Client ID** (not Android)
- This is what goes in `.env` as `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

### Step 5: Update .env

```bash
# .env file should have:
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=YOUR_WEB_CLIENT_ID_HERE
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=YOUR_ANDROID_CLIENT_ID_HERE
```

### Step 6: Rebuild App

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app
pnpm expo run:android
```

### Step 7: Test Again

- Open app
- Tap Google Sign-In
- Should work now (or show different error)

---

## Configuration Checklist

- [ ] Debug SHA1 obtained: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
- [ ] app.json package: `com.marketplace.deliveryapp`
- [ ] Google Cloud Console has Android OAuth credential
- [ ] Android credential has correct SHA1
- [ ] Android credential has correct package name
- [ ] .env has correct EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
- [ ] App.json has googleSignIn config with certificate hash
- [ ] INTERNET permission in app.json manifest

---

## Testing After Fix

Once you've updated Google Cloud Console:

1. **Rebuild app locally:**

   ```bash
   pnpm expo run:android
   ```

2. **Test on device:**
   - Open app
   - Tap "Sign in with Google"
   - Watch for:
     - ✅ Success: Shows user profile
     - ❌ Still error 12500: Config still mismatched
     - ❌ Different error: Different issue (make note)

3. **If still failing:**
   - Double-check SHA1 matches exactly (with colons in Console)
   - Try clearing Google Play Services cache on device
   - Try signing out of Google account and back in

---

## Error Code Reference

| Code  | Meaning                         | Action                                    |
| ----- | ------------------------------- | ----------------------------------------- |
| 12500 | Non-recoverable sign-in failure | Check SHA1 + package name in Google Cloud |
| 12501 | Network error                   | Check internet + Play Services            |
| 12502 | Cancelled by user               | Normal - user pressed cancel              |
| 12503 | In progress                     | Already signing in, wait                  |
| 10    | Play Services not available     | Update Play Services                      |

---

## Key Difference: Error 12500 vs NETWORK_ERROR

| Aspect        | Error 12500                     | NETWORK_ERROR             |
| ------------- | ------------------------------- | ------------------------- |
| **Cause**     | Config mismatch                 | Network unreachable       |
| **Fix**       | Update Google Cloud             | Enable WiFi/data          |
| **Retryable** | No - config issue               | Yes - retry helps         |
| **Message**   | Non-recoverable sign-in failure | Network connection failed |
| **Action**    | Fix Google Cloud config         | Check network             |

---

## Next Steps

1. **Immediately**: Run `keytool` command above to get current SHA1
2. **Then**: Go to Google Cloud Console and verify/update Android credential
3. **Then**: Rebuild app with `pnpm expo run:android`
4. **Then**: Test Google Sign-In on device again
5. **If still fails**: Check if SHA1 in device is different (release vs debug build)

---

## Support Resources

**Need help with Google Cloud Console?**

- Visit: https://console.cloud.google.com/apis/credentials
- Select project: "ABM Delivery App"
- Look for OAuth 2.0 credentials

**Still stuck?**

- Provide SHA1 from `keytool` command above
- Provide screenshot of Google Cloud Console credential
- Provide error message from device
- Include logs from: `adb logcat | grep -i "GoogleSignIn\|12500"`

---

**This is a configuration issue, not a code bug.**  
**All code changes have been made.** You now need to verify the configuration matches between your app and Google Cloud Console.

**Status**: 🔴 Requires Google Cloud Configuration Update  
**Blocker**: Configuration mismatch between app and Google Cloud  
**Next Action**: Update Google Cloud Console with correct SHA1
