# ✅ Google Maps Navigation - Setup Checklist

Use this checklist to get your navigation system running.

---

## 📋 Pre-Launch Checklist

4165986498326514
09/30
Emeka Ikwukeme

### **Step 1: Google Maps API Setup** ⏱️ 10 minutes

- [ ] Go to [Google Cloud Console](https://console.cloud.google.com/)
- [ ] Create new project (or select existing)
- [ ] Enable these APIs:
  - [ ] **Maps SDK for Android**
  - [ ] **Maps SDK for iOS**
  - [ ] **Directions API**
  - [ ] **Distance Matrix API**
- [ ] Create API key (Credentials section)
- [ ] Copy API key to safe place

### **Step 2: API Key Restrictions** (Recommended) ⏱️ 5 minutes

- [ ] Open API key settings in Google Cloud Console
- [ ] **Application restrictions**:
  - [ ] Android: Add package name `com.marketplace.deliveryapp`
  - [ ] Android: Add SHA-1 certificate fingerprint
  - [ ] iOS: Add bundle ID `com.marketplace.deliveryapp`
- [ ] **API restrictions** - Restrict to:
  - [ ] Maps SDK for Android
  - [ ] Maps SDK for iOS
  - [ ] Directions API
  - [ ] Distance Matrix API

### **Step 3: Configure App** ⏱️ 2 minutes

- [ ] Open `.env` file in `abm-delivery-app/`
- [ ] Find line: `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY_HERE`
- [ ] Replace `YOUR_GOOGLE_MAPS_API_KEY_HERE` with your actual key
- [ ] Save file
- [ ] **DO NOT commit `.env` to git**

### **Step 4: Rebuild App** ⏱️ 5 minutes

Run these commands:

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Clean and reinstall
pnpm install

# Rebuild native code
npx expo prebuild --clean

# Run on Android device
npx expo run:android --device

# Or run on iOS device
npx expo run:ios --device
```

- [ ] Commands executed successfully
- [ ] App installed on physical device (not emulator)

### **Step 5: Test Navigation** ⏱️ 10 minutes

- [ ] Open app on physical device
- [ ] Grant location permissions when prompted
- [ ] Grant background location permission (Android)
- [ ] Navigate to any test screen with navigation button
- [ ] Tap "Start Navigation" with test coordinates:
  ```typescript
  launchNavigation({
    latitude: 6.5244, // Lagos coordinates
    longitude: 3.3792,
    address: "Test Location",
  });
  ```
- [ ] Verify map appears
- [ ] Verify route displays (blue line)
- [ ] Verify user location shows (blue dot)
- [ ] Walk/drive and check:
  - [ ] Location updates every 2 seconds
  - [ ] Voice announces turns
  - [ ] Progress updates
  - [ ] Auto re-routing works (go off route)

---

## 🔧 Integration Checklist

### **Add Navigation to Your Screens**

#### **Option 1: Order Details Screen**

- [ ] Import hook: `import { useNavigationLauncher } from "@/src/hooks/useNavigationLauncher";`
- [ ] Add button to start navigation
- [ ] Pass order coordinates to `launchNavigation()`
- [ ] Test from order details screen

#### **Option 2: Active Deliveries List**

- [ ] Import hook
- [ ] Add "Navigate" button to each delivery item
- [ ] Launch navigation when tapped
- [ ] Test from deliveries list

#### **Option 3: Driver Dashboard**

- [ ] Import hook
- [ ] Add navigation button for active order
- [ ] Launch navigation for current delivery
- [ ] Test from dashboard

---

## 🐛 Troubleshooting Checklist

### **Map doesn't appear**

- [ ] Check API key is correct in `.env`
- [ ] Verify Maps SDK for Android/iOS is enabled
- [ ] Check internet connection
- [ ] Rebuild app: `npx expo prebuild --clean`

### **No route displays**

- [ ] Check Directions API is enabled
- [ ] Verify API key has correct restrictions
- [ ] Check console logs for errors
- [ ] Verify destination coordinates are valid

### **Voice doesn't work**

- [ ] Check device volume is up
- [ ] Check voice is enabled (speaker icon in panel)
- [ ] Test: tap voice toggle button
- [ ] Check device isn't in silent mode

### **GPS inaccurate**

- [ ] Test outdoors (not indoors)
- [ ] Test on physical device (not emulator)
- [ ] Check location services enabled on device
- [ ] Grant background location permission (Android)

### **"Off route" keeps triggering**

- [ ] Check GPS accuracy (outdoors)
- [ ] Increase `OFF_ROUTE_THRESHOLD` in `useNavigation.ts`
- [ ] Temporarily disable auto-reroute

---

## 📊 Monitoring Checklist

### **After Launch**

- [ ] Monitor API usage in [Google Cloud Console](https://console.cloud.google.com/)
- [ ] Check API costs (should be $0 with free tier)
- [ ] Monitor user feedback on navigation accuracy
- [ ] Track navigation success rate
- [ ] Check battery usage reports

---

## 🔒 Security Checklist

- [ ] `.env` is in `.gitignore`
- [ ] API key never committed to git
- [ ] API key has proper restrictions
- [ ] Different keys for dev/staging/production
- [ ] Billing alerts set up in Google Cloud

---

## 📱 Platform-Specific Checklists

### **Android**

- [ ] `ACCESS_FINE_LOCATION` permission in app.json
- [ ] `ACCESS_BACKGROUND_LOCATION` permission in app.json
- [ ] SHA-1 certificate added to API key restrictions
- [ ] Package name matches `com.marketplace.deliveryapp`
- [ ] Test on multiple Android devices

### **iOS**

- [ ] Location permissions in app.json
- [ ] Bundle ID matches `com.marketplace.deliveryapp`
- [ ] Bundle ID added to API key restrictions
- [ ] Test on multiple iOS devices
- [ ] Test with iOS location permission prompts

---

## ✅ Launch Readiness

### **Before Production Release**

- [ ] All tests passed on Android
- [ ] All tests passed on iOS
- [ ] API key configured properly
- [ ] API costs monitored
- [ ] Documentation read by team
- [ ] Integration complete in all delivery screens
- [ ] Error handling tested (no internet, no GPS)
- [ ] Voice navigation tested
- [ ] Auto re-routing tested
- [ ] User acceptance testing complete

---

## 📚 Documentation Checklist

### **Files to Read**

1. [ ] **NAVIGATION_INTEGRATION.md** - Start here for quick examples
2. [ ] **NAVIGATION_SETUP_GUIDE.md** - Full documentation
3. [ ] **NAVIGATION_IMPLEMENTATION_COMPLETE.md** - Technical overview

### **Share with Team**

- [ ] Share documentation with developers
- [ ] Share integration examples with team
- [ ] Conduct team walkthrough of navigation system
- [ ] Document any custom modifications

---

## 🎯 Quick Start (Minimal Path)

If you just want to test quickly:

1. [ ] Get Google Maps API key
2. [ ] Add to `.env`: `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_KEY`
3. [ ] Run: `cd abm-delivery-app && npx expo prebuild --clean`
4. [ ] Run: `npx expo run:android --device`
5. [ ] Test with:
   ```typescript
   const { launchNavigation } = useNavigationLauncher();
   launchNavigation({
     latitude: 6.5244,
     longitude: 3.3792,
   });
   ```

---

## 📞 Support Resources

### **Google Maps API**

- Documentation: https://developers.google.com/maps/documentation
- API Console: https://console.cloud.google.com/
- Pricing: https://developers.google.com/maps/billing-and-pricing

### **Expo Location**

- Documentation: https://docs.expo.dev/versions/latest/sdk/location/

### **React Native Maps**

- Documentation: https://github.com/react-native-maps/react-native-maps

---

## ✨ Current Status

**Implementation**: ✅ Complete  
**Testing**: ⏳ Requires device testing  
**Documentation**: ✅ Complete  
**Production Ready**: ⏳ Pending API key configuration

---

## 🚀 Next Action

**👉 Get your Google Maps API key and add it to `.env`**

Then follow Step 4 (Rebuild App) above.

---

**Last Updated**: 2024  
**Version**: 1.0.0  
**Status**: Ready for deployment
