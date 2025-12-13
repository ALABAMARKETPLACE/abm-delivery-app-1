# 🗺️ Google Maps Navigation - Complete Setup Guide

**Full turn-by-turn navigation system for delivery drivers**

---

## ✅ What's Implemented

### **Core Features**

- ✅ Google Maps SDK integration
- ✅ Real-time GPS tracking (high accuracy, 2s updates)
- ✅ Route calculation with Google Directions API
- ✅ Turn-by-turn instructions with voice guidance
- ✅ Automatic re-routing when off-course (50m threshold)
- ✅ Traffic-aware routing
- ✅ Progress tracking (distance, time, ETA)
- ✅ Professional UI (Google Maps style)
- ✅ Background location support (Android)

### **Files Created**

```
src/
├── services/
│   └── google-maps.service.ts       (442 lines) - API integration
├── hooks/
│   ├── useNavigation.ts              (532 lines) - Navigation logic
│   └── useNavigationLauncher.ts      (95 lines) - Launch helper
components/
└── navigation/
    └── NavigationPanel.tsx           (282 lines) - Bottom UI panel
app/
└── driver-navigation.tsx             (414 lines) - Main screen
```

**Total: ~1,765 lines of production code**

---

## 🚀 Quick Start (5 Steps)

### **Step 1: Get Google Maps API Key**

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select existing
3. Enable these APIs:
   - **Maps SDK for Android**
   - **Maps SDK for iOS**
   - **Directions API**
   - **Distance Matrix API**
4. Create API key in Credentials section
5. Restrict the key (recommended):
   - Android: Add your package name + SHA-1 certificate
   - iOS: Add your bundle identifier
   - APIs: Restrict to the 4 APIs above

### **Step 2: Configure Environment**

Open `.env` and add your key:

```bash
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### **Step 3: Rebuild App**

```bash
cd abm-delivery-app

# Clear cache and reinstall
pnpm install

# Rebuild with new config
npx expo prebuild --clean

# Run on device (emulator won't have GPS)
npx expo run:android
# OR
npx expo run:ios
```

### **Step 4: Test on Real Device**

⚠️ **Navigation requires real GPS - emulators won't work properly**

```bash
# Connect physical device via USB
# Enable USB debugging on Android

# Install on device
npx expo run:android --device

# Or scan QR code
npx expo start
```

### **Step 5: Launch from Your Code**

```typescript
import { useNavigationLauncher } from "@/src/hooks/useNavigationLauncher";

function YourDeliveryScreen() {
  const { launchNavigation } = useNavigationLauncher();

  const startNavigation = () => {
    launchNavigation({
      latitude: 6.5244,    // Delivery location
      longitude: 3.3792,
      address: "Customer Address, Lagos",
      orderId: "ORD123456",
    });
  };

  return (
    <Button onPress={startNavigation} title="Start Navigation" />
  );
}
```

---

## 📱 Usage Examples

### **Example 1: Navigate to Order Delivery Location**

```typescript
import { useNavigationLauncher } from "@/src/hooks/useNavigationLauncher";

function OrderDetailsScreen({ order }) {
  const { launchNavigation } = useNavigationLauncher();

  const navigateToCustomer = () => {
    launchNavigation({
      latitude: order.deliveryLocation.lat,
      longitude: order.deliveryLocation.lng,
      address: order.deliveryAddress,
      orderId: order.id,
    });
  };

  return (
    <TouchableOpacity onPress={navigateToCustomer}>
      <Text>🚗 Start Navigation</Text>
    </TouchableOpacity>
  );
}
```

### **Example 2: Navigate from Address String**

```typescript
import {
  useNavigationLauncher,
  geocodeAddress,
} from "@/src/hooks/useNavigationLauncher";

async function navigateToAddress(address: string, orderId: string) {
  const { launchNavigation } = useNavigationLauncher();

  // Convert address to coordinates
  const coords = await geocodeAddress(address);

  if (coords) {
    launchNavigation({
      ...coords,
      address,
      orderId,
    });
  } else {
    Alert.alert("Error", "Could not find location");
  }
}
```

### **Example 3: Direct Route Link**

```typescript
import { router } from "expo-router";

function quickNavigate(lat: number, lng: number) {
  router.push({
    pathname: "/driver-navigation",
    params: {
      destLat: lat.toString(),
      destLng: lng.toString(),
      destAddress: "Delivery Location",
    },
  });
}
```

---

## 🎯 How It Works

### **Navigation Flow**

```
User Taps "Start Navigation"
    ↓
[Permission Check] → Request location access
    ↓
[Route Calculation] → Google Directions API
    ↓
[GPS Tracking] → Updates every 2 seconds
    ↓
[Step Detection] → Within 30m of turn?
    ↓                    ↓
    No               Yes - Advance to next step
    ↓                    ↓
[Off-Route Check] → Within 50m of route?
    ↓                    ↓
    Yes               No - Auto reroute
    ↓                    ↓
[Voice Announcement] → At 500m, 200m, 100m, 50m
    ↓
[Arrival Detection] → Within 30m of destination
    ↓
Navigation Complete
```

### **Architecture Layers**

1. **Service Layer** (`google-maps.service.ts`)
   - API communication
   - Polyline decoding
   - Distance calculations
   - Route formatting

2. **Business Logic** (`useNavigation.ts` hook)
   - Location tracking
   - Step progression
   - Voice timing
   - Re-routing logic

3. **UI Layer** (`NavigationPanel.tsx` + `driver-navigation.tsx`)
   - Turn instructions
   - Map display
   - Controls
   - Progress indicators

---

## 🔧 Configuration

### **Android - AndroidManifest.xml**

Add to `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest>
  <!-- Add inside <manifest> -->
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />

  <application>
    <!-- Add inside <application> -->
    <meta-data
      android:name="com.google.android.geo.API_KEY"
      android:value="YOUR_API_KEY_HERE" />
  </application>
</manifest>
```

### **iOS - Info.plist**

Already configured in `app.json`:

```json
"locationAlwaysAndWhenInUsePermission": "Allow app to use your location for delivery tracking and turn-by-turn navigation."
```

### **Customization**

Edit constants in `useNavigation.ts`:

```typescript
// Location update frequency
const LOCATION_UPDATE_INTERVAL = 2000; // ms

// When to advance to next step
const STEP_COMPLETION_THRESHOLD = 30; // meters

// When to trigger re-routing
const OFF_ROUTE_THRESHOLD = 50; // meters

// When to announce turns
const VOICE_ANNOUNCEMENT_DISTANCES = [500, 200, 100, 50]; // meters
```

---

## 🎤 Voice Navigation

### **Announcement Logic**

Voice announces:

- **At distances**: 500m, 200m, 100m, 50m before turn
- **Content**: "In 500 meters, turn left onto Main Street"
- **Language**: Uses device language
- **Rate**: 0.9x speed (clear and natural)

### **Control Voice**

```typescript
// User can toggle voice on/off
navigationControls.toggleVoice();

// Check if enabled
const isEnabled = navigationState.voiceEnabled;
```

---

## 🔄 Auto Re-Routing

### **When It Triggers**

- User is >50m away from route polyline
- Checked every location update (2s)
- Announces "Recalculating route"

### **Control Auto Re-Routing**

```typescript
// Toggle auto re-routing
navigationControls.toggleAutoReroute();

// Manual reroute
navigationControls.recalculateRoute();
```

---

## 📊 Progress Tracking

Access real-time navigation state:

```typescript
const [state, controls] = useNavigation();

// Current position
state.currentLocation; // { latitude, longitude }
state.heading; // 0-360 degrees
state.speed; // m/s

// Route info
state.totalDistance; // meters
state.totalDuration; // seconds
state.remainingDistance;
state.remainingDuration;
state.estimatedArrival; // Date object
state.progress; // 0-1

// Current instruction
state.currentStep.instruction; // "Turn left onto Main St"
state.currentStep.distance; // meters to turn
state.currentStep.maneuver; // "turn-left"

// Status
state.isNavigating; // true/false
state.offRoute; // true/false
```

---

## 🎨 UI Components

### **NavigationPanel** (Bottom Panel)

Features:

- Large turn icon (48px)
- Distance to next turn
- Turn instruction text
- Trip metrics (time, distance, ETA)
- Voice toggle button
- Manual reroute button
- Stop navigation button
- Off-route warning bar (yellow)

### **Map View**

Features:

- Real-time user location (blue dot with arrow)
- Destination marker (orange pin)
- Route polyline (blue, 6px width)
- Traffic overlay
- Camera follow mode (auto-center)
- Manual pan (disables follow mode)
- Re-center button

---

## 🐛 Troubleshooting

### **Problem: Map doesn't show**

**Solution**:

- Check Google Maps API key in `.env`
- Verify APIs are enabled in Google Cloud Console
- Rebuild app: `npx expo prebuild --clean`

### **Problem: No voice announcements**

**Solution**:

- Check voice is enabled (speaker icon in panel)
- Test: `navigationControls.toggleVoice()`
- Check device volume

### **Problem: GPS not accurate**

**Solution**:

- Test on real device (not emulator)
- Ensure location services enabled on device
- Grant background location permission (Android)
- Test outdoors for better satellite reception

### **Problem: Route calculation fails**

**Solution**:

- Check Directions API is enabled
- Verify API key has correct restrictions
- Check internet connection
- Console logs will show error details

### **Problem: "Off route" keeps triggering**

**Solution**:

- Increase `OFF_ROUTE_THRESHOLD` in `useNavigation.ts`
- Check GPS accuracy (device sensors)
- Disable auto-reroute temporarily

---

## 💰 Cost Estimation

### **Google Maps API Pricing** (as of 2024)

| API                 | Free Tier  | Cost After            |
| ------------------- | ---------- | --------------------- |
| Directions API      | $200/month | $5 per 1,000 requests |
| Distance Matrix API | $200/month | $5 per 1,000 requests |
| Maps SDK (Android)  | Unlimited  | Free                  |
| Maps SDK (iOS)      | Unlimited  | Free                  |

**Example**: 100 deliveries/day = 3,000 routes/month

- Cost: **$0** (within free tier)

**Tips to minimize costs**:

- Cache routes when possible
- Use Distance Matrix for batch calculations
- Set API restrictions to prevent abuse

---

## 🔐 Security Best Practices

### **API Key Protection**

✅ **DO:**

- Restrict API key to specific APIs
- Add bundle ID/package name restrictions
- Use environment variables (`.env`)
- Never commit API key to Git

❌ **DON'T:**

- Hardcode API key in source code
- Use same key for dev and production
- Share API key publicly

### **Git Security**

Ensure `.env` is in `.gitignore`:

```bash
# .gitignore
.env
.env.local
.env.production
```

---

## 📚 API Reference

### **useNavigation Hook**

```typescript
const [state, controls] = useNavigation();

// State
state.currentLocation: Coordinates | null
state.heading: number | null
state.route: DirectionsRoute | null
state.isNavigating: boolean
// ... (see "Progress Tracking" section)

// Controls
controls.startNavigation(destination: Coordinates): Promise<void>
controls.stopNavigation(): void
controls.toggleVoice(): void
controls.toggleAutoReroute(): void
controls.recalculateRoute(): Promise<void>
```

### **useNavigationLauncher Hook**

```typescript
const { launchNavigation } = useNavigationLauncher();

launchNavigation({
  latitude: number,
  longitude: number,
  address?: string,
  orderId?: string,
}): Promise<void>

geocodeAddress(address: string): Promise<Coordinates | null>
```

---

## 🧪 Testing

### **Test Coordinates (Lagos, Nigeria)**

```typescript
// Victoria Island
{ latitude: 6.4281, longitude: 3.4219 }

// Ikeja
{ latitude: 6.6018, longitude: 3.3515 }

// Lekki
{ latitude: 6.4474, longitude: 3.5495 }
```

### **Manual Test Flow**

1. Start app on physical device
2. Grant location permissions
3. Navigate to any screen with navigation button
4. Tap "Start Navigation"
5. Walk/drive and observe:
   - Map updates every 2s
   - Route polyline displays
   - Voice announces turns
   - Progress updates
   - Auto re-routing when off course

---

## 📦 Dependencies

```json
{
  "expo": "~54.0.27",
  "react-native": "0.81.5",
  "react-native-maps": "1.20.1",
  "expo-location": "^19.0.8",
  "expo-speech": "14.0.8",
  "react-native-maps-directions": "1.9.0",
  "@react-native-community/geolocation": "3.4.0"
}
```

---

## 🚦 Next Steps

### **Immediate**

1. ✅ Get Google Maps API key
2. ✅ Add to `.env`
3. ✅ Rebuild app
4. ✅ Test on device

### **Integration**

- Add navigation button to order details screen
- Add to active delivery tracking screen
- Add to driver dashboard

### **Enhancements** (Optional)

- Save recent destinations
- Multiple waypoints (pickup → multiple drops)
- Night mode for map
- Speed limit warnings
- Route history/analytics
- Offline map caching

---

## 📞 Support

**Common Issues**: See "Troubleshooting" section above

**Google Maps API Issues**:

- [Google Maps Platform Docs](https://developers.google.com/maps/documentation)
- [API Key Best Practices](https://developers.google.com/maps/api-security-best-practices)

**Expo Location Issues**:

- [expo-location Docs](https://docs.expo.dev/versions/latest/sdk/location/)

---

## ✅ Checklist

Before going to production:

- [ ] Google Maps API key obtained
- [ ] API key added to `.env`
- [ ] APIs enabled (Maps SDK, Directions, Distance Matrix)
- [ ] API key restricted (bundle ID + APIs)
- [ ] Tested on physical Android device
- [ ] Tested on physical iOS device
- [ ] Location permissions granted
- [ ] Voice navigation tested
- [ ] Auto re-routing tested
- [ ] Navigation integrated in delivery screens
- [ ] Error handling tested (no internet, no GPS)
- [ ] Cost monitoring setup (Google Cloud Console)

---

**🎉 Setup Complete! Your delivery drivers now have professional turn-by-turn navigation.**
