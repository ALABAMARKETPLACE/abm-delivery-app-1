# Google Sign-In DEVELOPER_ERROR Fix

## The Error

```
DEVELOPER_ERROR: Follow troubleshooting instructions at
https://react-native-google-signin.github.io/docs/troubleshooting
```

This happens when the SHA-1 certificate hash doesn't match what's registered in Google Cloud Console.

---

## Root Cause Checklist

| Check              | Your Value                                                    | Where to Verify               |
| ------------------ | ------------------------------------------------------------- | ----------------------------- |
| SHA-1 in app.json  | `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25` | app.json line 43              |
| Package name       | `com.marketplace.deliveryapp`                                 | app.json line 17              |
| Android Client ID  | `10443314472-ltpavh4rh8ehfei1tpg7rj4fvcpojr9j`                | .env GOOGLE_ANDROID_CLIENT_ID |
| Google Cloud OAuth | Must match above                                              | Google Cloud Console          |

---

## Fix Steps (Do These in Order)

### Step 1: Verify Your SHA-1 Matches Google Cloud

1. Open [Google Cloud Console](https://console.cloud.google.com)
2. Go to **APIs & Services** → **Credentials**
3. Find your **Android OAuth 2.0 Client ID**
4. Click it to expand
5. Look for **Fingerprints** or **SHA-1**
6. **MUST BE**: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`

**If it doesn't match:**

- Delete the old credential
- Create a new Android OAuth 2.0 Client ID
- Use this SHA-1: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
- Copy the new **Client ID** from Google Cloud

### Step 2: Update Your .env File

Replace `GOOGLE_ANDROID_CLIENT_ID` with the one from Step 1:

```env
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=10443314472-ltpavh4rh8ehfei1tpg7rj4fvcpojr9j.apps.googleusercontent.com
```

### Step 3: Verify app.json Has Correct SHA-1

Your `app.json` should have:

```json
"android": {
  "package": "com.marketplace.deliveryapp",
  "config": {
    "googleSignIn": {
      "certificateHash": "5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25"
    }
  }
}
```

### Step 4: Clear Cache & Rebuild

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Clear all caches
npx expo start --clear
# Press 'a' to open on Android

# Or rebuild from scratch
npx expo run:android --clean
```

### Step 5: Test

1. Open the app
2. Click **Google Sign-In** button
3. Should work now ✅

---

## If Still Failing

1. **Check package name** in Google Cloud matches `com.marketplace.deliveryapp`
2. **Check SHA-1** is exactly: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
3. **Clear Play Services cache** on device:
   - Settings → Apps → Google Play Services → Storage → Clear Cache
4. **Rebuild app**: `npx expo run:android --clean`

---

## Quick Comparison Table

### What You Have

```
Package: com.marketplace.deliveryapp
SHA-1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
Android Client ID: 10443314472-ltpavh4rh8ehfei1tpg7rj4fvcpojr9j
```

### What Google Cloud Should Have

```
Package: com.marketplace.deliveryapp
SHA-1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
Client ID: 10443314472-ltpavh4rh8ehfei1tpg7rj4fvcpojr9j
```

If they don't match exactly → Google Sign-In will fail.

---

## Common Mistakes

❌ **Wrong**: Using Web Client ID for Android  
✅ **Right**: Using Android Client ID for Android

❌ **Wrong**: Different SHA-1 in two places  
✅ **Right**: Same SHA-1 everywhere

❌ **Wrong**: Old cached build  
✅ **Right**: Clean rebuild with `--clean` flag

---

## Need Fresh Setup?

If nothing works, start fresh:

1. Delete Android OAuth credential in Google Cloud
2. Create new one with package: `com.marketplace.deliveryapp`
3. Add SHA-1: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
4. Copy new Client ID
5. Update `.env` file
6. Run: `npx expo run:android --clean`

That's it.
