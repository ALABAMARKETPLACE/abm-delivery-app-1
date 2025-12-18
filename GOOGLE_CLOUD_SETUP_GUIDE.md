# Complete Google Cloud Setup Guide

## Step 1: Create New Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click **"Select a Project"** (top left)
3. Click **"NEW PROJECT"**
4. Enter name: `Alaba Delivery App` or similar
5. Click **CREATE**
6. Wait for project to be created (may take 1-2 minutes)

---

## Step 2: Enable Required APIs

### Enable Google Maps API

1. In Cloud Console, go to **APIs & Services** → **Library**
2. Search for **"Maps SDK for Android"**
3. Click it and press **ENABLE**
4. Wait for it to enable

### Enable Google Sign-In API

1. Go to **APIs & Services** → **Library** again
2. Search for **"Google+ API"** (deprecated but required for setup)
3. Click it and press **ENABLE**

### Enable OAuth 2.0 Configuration

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. If prompted: Click **CONFIGURE CONSENT SCREEN** first
   - Choose **External**
   - Fill required fields (App name, email, etc.)
   - Add scopes: Search and add `email` and `profile`
   - Save
4. Back to Credentials, click **+ CREATE CREDENTIALS** → **OAuth client ID**
5. Select **Android** as application type

---

## Step 3: Create Android OAuth Credential

When creating Android OAuth:

1. **Application type**: Android
2. **Package name**: `com.marketplace.deliveryapp`
3. **SHA-1 certificate fingerprint**: ⬇️ Use this ⬇️

---

## 🔑 SHA-1 for Your App

```
5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
```

**This is your debug keystore SHA-1.** Use it for development.

For production later, you'll need to generate a different SHA-1 from your release keystore.

---

## Step 4: Create API Keys

### Maps API Key

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **API Key**
3. In the popup, copy the key (it's your Maps API Key)
4. Click **EDIT** (pencil icon)
5. **Restrict key to Android apps**
6. Add your package: `com.marketplace.deliveryapp`
7. Add SHA-1: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
8. **SAVE**

**Note**: You now have your Maps API Key (looks like: `AIzaSy...`)

---

## Step 5: Get OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Under **OAuth 2.0 Client IDs**, find your Android credential
3. Click it to see details
4. Copy:
   - **Client ID** (ends with `.apps.googleusercontent.com`)
   - **Client Secret** (in the dialog, if available)

---

## Step 6: Update Your Project Files

### File 1: `app.json`

```json
"android": {
  "package": "com.marketplace.deliveryapp",
  "config": {
    "googleMaps": {
      "apiKey": "YOUR_MAPS_API_KEY_HERE"
    },
    "googleSignIn": {
      "certificateHash": "5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25"
    }
  }
}
```

### File 2: `abm-delivery-app/.env`

```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_MAPS_API_KEY_HERE
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=YOUR_MAPS_API_KEY_HERE
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=YOUR_ANDROID_CLIENT_ID_HERE
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=YOUR_ANDROID_CLIENT_ID_HERE
```

### File 3: `new-alaba-marketplace/.env`

```env
GOOGLE_OAUTH_CLIENT_ID=YOUR_ANDROID_CLIENT_ID_HERE
GOOGLE_OAUTH_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:3002/auth/google/callback
GOOGLE_MAPS_API_KEY=YOUR_MAPS_API_KEY_HERE
```

---

## Step 7: Verify Everything

- ✅ Maps API enabled
- ✅ OAuth 2.0 configured
- ✅ Android credential created with correct SHA-1
- ✅ API keys restricted to your app
- ✅ Environment variables updated
- ✅ app.json has correct SHA-1

---

## Common Issues & Fixes

| Issue                    | Fix                                                                |
| ------------------------ | ------------------------------------------------------------------ |
| "SHA-1 mismatch"         | Use: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25` |
| Maps not loading         | Verify Maps API is **ENABLED** in console                          |
| Google Sign-In fails     | Verify OAuth credential has correct SHA-1                          |
| API key restricted error | Add package + SHA-1 to API key restrictions                        |

---

## Deployment Checklist

- [ ] New Google Cloud project created
- [ ] Maps SDK for Android enabled
- [ ] OAuth 2.0 configured
- [ ] Android credential created
- [ ] API Key generated and restricted
- [ ] app.json updated with SHA-1
- [ ] .env files updated with API keys
- [ ] Build app: `npx expo run:android`
- [ ] Test Google Sign-In
- [ ] Test Maps functionality

---

**That's it!** Your setup is complete. All APIs should work now.
