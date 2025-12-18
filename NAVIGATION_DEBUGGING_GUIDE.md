# Navigation Route Error - Debugging Guide

## Error: "No route found between these locations"

This error occurs when Google Maps API returns `ZERO_RESULTS`, which typically means:

### Root Causes

1. **Invalid Coordinates** - NaN, null, 0, or malformed numbers
2. **Different Regions** - Origin and destination in completely different areas (e.g., origin in Nigeria, destination in Kenya)
3. **Water Separation** - Both points exist but are separated by water/borders with no road route
4. **API Limitations** - Coordinates too far apart or outside supported regions

---

## How to Debug

### 1. **Check Console Logs**

When you see the error, look for these log messages (Xcode console or Android Studio):

```
📋 Navigation coordinates validated:
  origin: Not provided (will use device location) | { lat: 6.5244, lng: 3.3792 }
  destination: { lat: 6.465, lng: 3.42 }

📦 Route params:
  { destLat: "6.465", destLng: "3.42", originLat: "6.5244", originLng: "3.3792" }

📍 Calculating route...
  from: 6.524400, 3.379200
  to: 6.465000, 3.420000

🗺️ Fetching directions:
  origin: 6.524400, 3.379200
  destination: 6.465000, 3.420000
  mode: driving

❌ ZERO_RESULTS - Possible issues:
  origin: 6.524400, 3.379200
  destination: 6.465000, 3.420000
  message: No route found...
```

### 2. **Verify Coordinates**

**Valid Lagos Coordinates Range:**

- **Latitude:** 6.0° to 6.9° N
- **Longitude:** 3.0° to 4.0° E

**Check if your coordinates fall within these ranges:**

```
Origin:       lat=6.524400, lng=3.379200 ✅ VALID
Destination:  lat=6.465000, lng=3.420000 ✅ VALID
```

### 3. **Test in Google Maps Web**

Go to [Google Maps](https://maps.google.com):

1. Click the "+" on the map to add a marker at coordinates:
   - Origin: `6.524400, 3.379200` (Lekki, Lagos)
   - Destination: `6.465000, 3.420000` (Victoria Island, Lagos)
2. If both pins appear and are connected by roads → coordinates are valid
3. If one pin doesn't appear or there's no route → coordinates issue

---

## Database Verification

Check if orders have valid coordinates:

```sql
-- In your PostgreSQL database
SELECT id,
       "deliveryLatitude",
       "deliveryLongitude",
       "originLatitude",
       "originLongitude"
FROM orders
WHERE "deliveryLatitude" IS NOT NULL
LIMIT 5;
```

**Expected output:**

```
id    | deliveryLatitude | deliveryLongitude | originLatitude | originLongitude
------|------------------|-------------------|----------------|---------------
1     | 6.465            | 3.42              | 6.5244         | 3.3792
2     | 6.485            | 3.41              | 6.5244         | 3.3792
```

---

## Known Issues & Solutions

### Issue 1: Origin/Destination are 0 or NULL

**Symptom:** Coordinates show as `0, 0` or missing

**Solution:**

```typescript
// In DriverOrderActions.tsx - handleStartNavigation()

// Verify order has coordinates before calling launchNavigation
console.log("Order data:", {
  deliveryLatitude: (order as any).deliveryLatitude,
  deliveryLongitude: (order as any).deliveryLongitude,
  originLatitude: (order as any).originLatitude,
  originLongitude: (order as any).originLongitude,
});

// If all are NULL, check database migration ran:
// Run: npm run migrate (in backend/new-alaba-marketplace)
```

### Issue 2: Using Default Lagos Coordinates

**Current fallback in code:**

```typescript
// If coordinates missing, defaults to:
destLatitude = 6.5244; // Lekki
destLongitude = 3.3792;

originLatitude = 6.465; // Victoria Island
originLongitude = 3.42;
```

These are real locations 6-7 km apart. If still getting ZERO_RESULTS, check if API key is restricted.

### Issue 3: Different Regions

**Symptom:** One coordinate in Lagos, one in another country

**Check:**

- Ensure ALL orders' origin coordinates are in Lagos
- Validate database seed has correct locations

---

## API Key Verification

Make sure your Google Maps API Key has proper permissions:

```bash
# In your .env file:
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=AIzaSyBSfNkpBeLSXPTsNnmvPuQPgkLs2_9mglI
```

**Verify in Google Cloud Console:**

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Search "Directions API" → Enable it
3. Check API Key restrictions - should have:
   - ✅ Directions API
   - ✅ Maps SDK for Android
   - ✅ Maps JavaScript API
   - ✅ Geocoding API

---

## Step-by-Step Fix

If you're still getting ZERO_RESULTS after these checks:

### Step 1: Verify Database

```bash
cd abm-delivery-app
npm run seed:run  # Re-seed with valid Lagos locations
```

### Step 2: Check Console Output

Start app and tap "Start Navigation" → Watch for exact coordinate log lines

### Step 3: Test Coordinates in Google Maps Web

Copy the exact coordinates from logs and test at maps.google.com

### Step 4: Clear App Cache

```bash
# iOS
rm -rf ~/Library/Developer/Xcode/DerivedData

# Android
./gradlew clean (in android folder)
```

### Step 5: Rebuild and Test

```bash
pnpm start --clear
```

---

## Expected Success Log

When working correctly, you should see:

```
✅ Origin coordinates included in route params
📦 Route params: {
  destLat: "6.465",
  destLng: "3.42",
  originLat: "6.5244",
  originLng: "3.3792",
  ...
}

🗺️ Fetching directions:
  origin: 6.524400, 3.379200
  destination: 6.465000, 3.420000
  mode: driving

✅ Got 1 route(s)
✅ Route calculated: {
  distance: "6.5 km",
  duration: "12 mins",
  steps: 8
}
```

---

## Quick Reference: Lagos Test Locations

**Lekki (Starting Point):**

- Latitude: 6.5244
- Longitude: 3.3792

**Victoria Island (Destination):**

- Latitude: 6.4701
- Longitude: 3.4235

**Ikoyi (Alternative Destination):**

- Latitude: 6.4633
- Longitude: 3.3725

**Ajah (Far Destination):**

- Latitude: 6.5389
- Longitude: 3.5289

All these are valid Lagos locations with confirmed road routes between them.
