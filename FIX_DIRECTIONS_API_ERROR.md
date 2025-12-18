# ⚠️ URGENT: Fix "Directions API access denied" Error

## 🎯 The Issue

Your app is getting `REQUEST_DENIED` from Google Maps API. This means the API key can't access the Directions API.

## ✅ QUICK FIX (5 minutes)

### **Step 1: Open Google Cloud Console**

```
1. Go to: https://console.cloud.google.com/
2. Look at the top-left dropdown → Select your project
   (If you don't have a project, create one: ABM Delivery App)
```

### **Step 2: Enable Directions API**

```
1. Top-left menu → APIs & Services → Enabled APIs and Services
2. Click "Enable APIs and Services" (blue button, top)
3. Search: "Directions API"
4. Click on "Directions API"
5. Click "Enable" (blue button)
6. Wait for it to turn blue and show "Enabled"
```

### **Step 3: Check Your API Key**

```
1. Left menu → Credentials
2. Find your API Key (click to open if needed)
3. Look for this section: "API Restrictions"
4. Options:
   ✅ Option A: "Don't restrict key" (easiest for dev)
   ✅ Option B: Add "Directions API" to the list (recommended)
5. Click "Save" if you made changes
```

### **Step 4: Verify Other APIs Are Enabled**

Go back to "Enabled APIs and Services" and check:

- ✅ Maps SDK for Android (required)
- ✅ Maps SDK for iOS (required)
- ✅ Directions API (JUST ENABLED)
- ✅ Distance Matrix API (optional)

If any are missing, repeat Step 2 for each one.

### **Step 5: Rebuild Your App**

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Clean rebuild (important!)
npx expo prebuild --clean

# Run on Android
npx expo run:android

# Or on iOS
npx expo run:ios
```

**⏳ Important:** Changes take **2-3 minutes** to propagate after enabling APIs!

---

## 🧪 Test If It Works

After rebuilding, add this to your app startup to test:

```typescript
// In your app layout or component
import { useEffect } from 'react';
import { testGoogleMapsAPI } from '@/TEST_GOOGLE_MAPS_API';

export default function App() {
  useEffect(() => {
    // Test on startup (dev only)
    if (__DEV__) {
      testGoogleMapsAPI();
    }
  }, []);

  return (
    // your app...
  );
}
```

Check the console logs. You should see:

```
✅ PASS: API Key is set
✅ PASS: API is reachable and responsive
✅ PASS: Route calculation works
✅ ALL TESTS PASSED - API IS PROPERLY CONFIGURED
```

---

## ❌ Still Getting Error? Checklist

- [ ] Directions API shows "Enabled" (blue toggle) in Google Cloud
- [ ] Waited at least 2-3 minutes after enabling
- [ ] App rebuilt with `npx expo prebuild --clean`
- [ ] API Key has Directions API in restrictions (or no restrictions)
- [ ] API Key is the right one (check: AIzaSyBSfNkpBe...)
- [ ] Billing is enabled: https://console.cloud.google.com/billing

---

## 🔍 Debug Info

Your current API key setup:

- **API Key:** `AIzaSyBSfNkpBeLSXPTsNnmvPuQPgkLs2_9mglI`
- **Android Key:** `AIzaSyBSfNkpBeLSXPTsNnmvPuQPgkLs2_9mglI`
- **iOS Key:** `AIzaSyDpXic-_fTN5eF8J0m2ZT-3i8xoMprrrDQ`

**If these don't work:** Get a new one from Google Cloud Console

---

## 🚀 Production vs Development

### **Development (Testing)**

```
# .env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBSfNkpBe...
# No restrictions - easier to test
```

### **Production**

```
# .env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBSfNkpBe...
# Restricted to: Android app (package: com.marketplace.deliveryapp)
# Restricted APIs: Directions, Maps SDKs, Distance Matrix
```

---

## 📞 Still Stuck?

1. Check the console logs for the exact error
2. Run `testGoogleMapsAPI()` to see detailed diagnostics
3. Compare your API key setup with steps above
4. Verify project name in Google Cloud Console matches

**Google Cloud Support:** https://developers.google.com/maps/support

---

**Status:** 🔴 ERROR - Requires immediate action  
**Solution:** Enable Directions API in Google Cloud Console + Rebuild  
**Time to fix:** ~5 minutes
