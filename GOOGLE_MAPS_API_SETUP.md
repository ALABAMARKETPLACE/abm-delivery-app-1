# 🗺️ Google Maps API Setup Guide

## Error: "Navigation API access denied"

This error occurs when the Google Maps API key doesn't have the required APIs enabled or isn't properly configured.

---

## ✅ Quick Fix (5 minutes)

### **Step 1: Get Your API Key**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Click on **"Enable APIs and Services"**
4. Search for and **enable** these APIs:
   - ✅ **Directions API**
   - ✅ **Maps SDK for Android**
   - ✅ **Maps SDK for iOS**
   - ✅ **Distance Matrix API** (optional, for optimization)
   - ✅ **Geocoding API** (optional, for address lookup)

5. Go to **Credentials** → **Create Credentials** → **API Key**
6. Copy your API key

### **Step 2: Configure Your App**

Open `.env` file in the project root:

```bash
# .env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE
```

Replace `YOUR_API_KEY_HERE` with your actual API key.

### **Step 3: Rebuild the App**

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Clean rebuild
npx expo prebuild --clean

# Run on Android (or iOS)
npx expo run:android
```

---

## 🔧 Detailed Configuration

### **1. Google Cloud Console Setup**

```
1. Open: https://console.cloud.google.com/
2. Create New Project
   - Name: "ABM Delivery App"
   - Organization: (optional)

3. Enable APIs:
   ✓ Go to "APIs & Services" → "Enable APIs and Services"
   ✓ Search: "Directions API" → Enable
   ✓ Search: "Maps SDK for Android" → Enable
   ✓ Search: "Maps SDK for iOS" → Enable
   ✓ Search: "Distance Matrix API" → Enable
   ✓ Search: "Geocoding API" → Enable (optional)

4. Create API Key:
   ✓ Go to "Credentials"
   ✓ Click "Create Credentials" → "API Key"
   ✓ Copy the key
```

### **2. API Key Restrictions (Recommended)**

**Important:** Restrict your API key to prevent unauthorized use and stay within free tier.

```
1. In Google Cloud Console → Credentials
2. Click on your API Key
3. Set Application Restrictions:
   - Type: "Android apps"
   - Add: Your app's package name
   - Package: com.marketplace.deliveryapp

4. Set API Restrictions:
   ✓ Restrict to specific APIs:
     - Directions API
     - Maps SDK for Android
     - Maps SDK for iOS
     - Distance Matrix API
     - Geocoding API
```

### **3. Configure .env File**

Location: `/Users/macbook/Desktop/delivery-app/abm-delivery-app/.env`

```dotenv
# Google Maps API Keys
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBSfNkpBeLSXPTsNnmvPuQPgkLs2_9mglI
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=AIzaSyBSfNkpBeLSXPTsNnmvPuQPgkLs2_9mglI
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS=AIzaSyDpXic-_fTN5eF8J0m2ZT-3i8xoMprrrDQ

# Other Configuration
EXPO_PUBLIC_API_URL=http://192.168.43.85:3002/api/v1
EXPO_PUBLIC_APP_ENV=development
```

### **4. Rebuild the App**

```bash
# Clean prebuild (removes old native code)
npx expo prebuild --clean

# Run on Android
npx expo run:android

# Or run on iOS
npx expo run:ios
```

---

## 🚨 Common Errors & Solutions

### **Error 1: "Navigation API access denied"**

**Cause:** Directions API not enabled or API key restrictions too strict.

**Fix:**

```bash
1. Go to Google Cloud Console
2. Search "Directions API" → Enable it
3. Check API Key restrictions → Add "Directions API"
4. Rebuild app: npx expo prebuild --clean && npx expo run:android
```

### **Error 2: "INVALID_REQUEST" or bad coordinates**

**Cause:** Invalid latitude/longitude values.

**Fix:**

```typescript
// ✅ Correct: Numbers between -180/180 (lng) and -90/90 (lat)
const route = await googleMapsService.getDirections(
  { latitude: 6.5244, longitude: 3.3792 }, // Lagos
  { latitude: 6.55, longitude: 3.4 } // Lagos
);

// ❌ Wrong: Out of range
const route = await googleMapsService.getDirections(
  { latitude: 356.5244, longitude: 693.3792 }, // Invalid!
  { latitude: 6.55, longitude: 3.4 }
);
```

### **Error 3: "ZERO_RESULTS"**

**Cause:** Route not found (coordinates might be in different countries/regions).

**Fix:**

```typescript
// ✅ Use coordinates in same region
const route = await googleMapsService.getDirections(
  { latitude: 6.5244, longitude: 3.3792 }, // Lagos, Nigeria
  { latitude: 6.55, longitude: 3.4 } // Also Lagos
);
```

### **Error 4: "Over quota" or "BILLING_NOT_ENABLED"**

**Cause:** Google Cloud billing not enabled or quota exceeded.

**Fix:**

```
1. Enable Billing:
   - Go to Google Cloud Console → Billing
   - Create a billing account
   - Link it to your project

2. Check Quotas:
   - APIs & Services → Quotas
   - Increase limits if needed (free tier: 25,000 requests/day)
```

---

## 📊 API Pricing

**Google Maps API is FREE with these limits:**

| API             | Free Daily Limit |
| --------------- | ---------------- |
| Directions      | 25,000 requests  |
| Distance Matrix | 25,000 requests  |
| Geocoding       | 25,000 requests  |
| Maps SDK        | Unlimited        |

**Billing:** After free tier, charges apply (~$5-10 per 1,000 requests depending on API)

---

## ✅ Verification Checklist

- [ ] API Key created in Google Cloud Console
- [ ] These APIs enabled: Directions, Maps SDKs, Distance Matrix
- [ ] API Key added to `.env` file
- [ ] `.env` file NOT committed to git (check `.gitignore`)
- [ ] App rebuilt with `npx expo prebuild --clean`
- [ ] App runs without "Navigation API access denied" error
- [ ] Navigation works end-to-end (pick location → see route)

---

## 🔍 Debug Mode

Enable detailed logging to troubleshoot:

```typescript
// In your component or screen
import { googleMapsService } from "@/src/services/google-maps.service";

// Test the service directly
async function testNavigation() {
  try {
    const route = await googleMapsService.getDirections(
      { latitude: 6.5244, longitude: 3.3792 },
      { latitude: 6.55, longitude: 3.4 }
    );
    console.log("✅ Navigation works!", route);
  } catch (error) {
    console.error("❌ Navigation error:", error);
  }
}
```

Check the console logs for:

- ✅ "Google Maps API Key configured"
- ✅ "Fetching directions with params"
- ✅ "Google Maps API Response: status: OK"

---

## 🆘 Still Not Working?

### **Check These:**

1. **API Key Format:**

   ```bash
   # Should look like: AIza... (standard Google API key format)
   echo $EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
   ```

2. **Environment Variables Loaded:**

   ```bash
   # Verify .env is in the right place
   cat /Users/macbook/Desktop/delivery-app/abm-delivery-app/.env | grep GOOGLE_MAPS
   ```

3. **App Rebuilt:**

   ```bash
   # Do a clean rebuild
   rm -rf node_modules .expo
   pnpm install
   npx expo prebuild --clean
   npx expo run:android
   ```

4. **Google Cloud Console:**
   - Confirm APIs are "Enabled" (blue toggle)
   - Confirm API Key has no restrictions OR includes required APIs
   - Confirm project has billing enabled

### **Get Help:**

- [Google Maps Platform Support](https://developers.google.com/maps/support)
- [Expo Documentation](https://docs.expo.dev/)
- Check console logs for detailed error messages

---

**Last Updated:** December 16, 2025  
**Status:** ✅ Production Ready  
**Version:** 1.0.0
