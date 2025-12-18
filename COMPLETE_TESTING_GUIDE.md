# ABM Delivery App - Complete Testing Guide

## 🎯 Current Status

- ✅ Backend: Running & tested (http://192.168.43.85:3002)
- ✅ Google OAuth: Implemented & tested
- ✅ Email/Password Auth: Working
- ✅ Navigation System: Fully integrated
- ⏳ New APK: Building now

## 🔐 Test Accounts

### Driver Account (Email/Password)

```
Email: driver@test.com
Password: test123456
Role: Driver
```

### Google Sign-In

```
Method: Tap "Continue with Google"
Result: Auto-creates account with selected Google email
Role: Driver (default)
```

## 📱 Installation Steps

### 1. Find Latest APK

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app
find android/app/build/outputs/apk -name "*.apk" -type f -newer PRODUCTION_READY_CHECKLIST.md
```

### 2. Install on Emulator

```bash
# Uninstall old version
adb uninstall com.marketplace.deliveryapp

# Install new APK
adb install -r android/app/build/outputs/apk/release/app-release.apk

# Launch app
adb shell monkey -p com.marketplace.deliveryapp -c android.intent.category.LAUNCHER 1
```

### 3. Install on Physical Device

```bash
# Option A: USB Connection
adb devices  # Verify device connected
adb install -r android/app/build/outputs/apk/release/app-release.apk

# Option B: Google Drive (already set up)
# APK uploaded to Google Drive
# Download on device and install
```

## ✅ Testing Checklist

### Authentication Tests

#### Test 1: Email/Password Login

- [ ] Open app
- [ ] Enter: `driver@test.com`
- [ ] Enter: `test123456`
- [ ] Tap "Sign In"
- [ ] **Expected**: Loading spinner → Driver Dashboard
- [ ] **Verify**: User name shows "Test Driver"

#### Test 2: Email Login Error Handling

- [ ] Enter wrong password
- [ ] Tap "Sign In"
- [ ] **Expected**: Error alert "Invalid credentials"
- [ ] **Verify**: Can retry login

#### Test 3: Google Sign-In

- [ ] Tap "Continue with Google" button
- [ ] **Expected**: Google account picker appears
- [ ] Select any Google account
- [ ] **Expected**: Returns to app → Driver Dashboard
- [ ] **Verify**: User name shows Google account name

#### Test 4: Google Sign-In Error

- [ ] Tap "Continue with Google"
- [ ] Cancel/dismiss Google picker
- [ ] **Expected**: Returns to login screen
- [ ] **Verify**: No crash, can retry

### Navigation Tests

#### Test 5: Basic Navigation

- [ ] Login as driver
- [ ] Navigate to "Deliveries" or "Orders" tab
- [ ] Tap any order with delivery address
- [ ] Tap "Start Navigation" or navigate icon
- [ ] **Expected**: Full-screen map opens
- [ ] **Verify**: Route drawn from current location to destination
- [ ] **Verify**: Blue dot shows current location

#### Test 6: Navigation Controls

- [ ] Start navigation (from Test 5)
- [ ] Tap voice toggle button
- [ ] **Verify**: Voice on/off indicator changes
- [ ] Move map by dragging
- [ ] **Verify**: Re-center button appears
- [ ] Tap re-center button
- [ ] **Verify**: Map centers on current location
- [ ] Tap "Stop Navigation"
- [ ] **Verify**: Returns to previous screen

#### Test 7: Voice Guidance

- [ ] Start navigation
- [ ] Enable voice (speaker icon)
- [ ] Wait for turn instruction
- [ ] **Expected**: Voice announces "In 500 meters, turn left" (example)
- [ ] **Verify**: Announcements at 500m, 200m, 100m, 50m before turn

#### Test 8: Live GPS Tracking

- [ ] Start navigation
- [ ] Walk/move with device
- [ ] **Verify**: Blue dot moves on map
- [ ] **Verify**: Heading arrow rotates with direction
- [ ] **Verify**: Distance to next turn updates
- [ ] **Verify**: ETA updates

#### Test 9: Auto Re-routing

- [ ] Start navigation
- [ ] Deliberately go off-route (walk wrong direction)
- [ ] **Expected**: Yellow warning bar appears "Off Route"
- [ ] **Verify**: New route calculated automatically
- [ ] **Verify**: Map updates with new route

#### Test 10: Navigation UI Elements

- [ ] Check progress bar at top (0-100%)
- [ ] Verify turn icon shows correct maneuver type
- [ ] Check distance display (meters/kilometers)
- [ ] Check time remaining display
- [ ] Check ETA (estimated arrival time)
- [ ] Verify all text is readable

### App Performance Tests

#### Test 11: Token Refresh

- [ ] Login successfully
- [ ] Use app normally for 5 minutes
- [ ] **Expected**: No session expiry, auto-refresh works
- [ ] **Verify**: Can navigate between screens

#### Test 12: Network Error Handling

- [ ] Turn on Airplane mode
- [ ] Try to login
- [ ] **Expected**: Error message about network
- [ ] Turn off Airplane mode
- [ ] Retry
- [ ] **Expected**: Login works

#### Test 13: App Restart

- [ ] Login successfully
- [ ] Force-close app (swipe away from recents)
- [ ] Reopen app
- [ ] **Expected**: Still logged in, no need to re-authenticate
- [ ] **Verify**: User data persisted

### Dashboard Tests

#### Test 14: Driver Dashboard

- [ ] Login as driver
- [ ] **Verify**: Dashboard shows:
  - [ ] Today's deliveries count
  - [ ] Earnings/stats
  - [ ] Active orders
  - [ ] Quick actions
- [ ] Tap each tab/section
- [ ] **Verify**: No crashes

#### Test 15: Order Actions

- [ ] View order details
- [ ] Test order status updates:
  - [ ] Accept order
  - [ ] Mark picked up
  - [ ] Mark out for delivery
  - [ ] Confirm delivery
- [ ] **Verify**: Status updates successfully
- [ ] **Verify**: Confirmation codes work

## 🐛 Known Issues & Workarounds

### Issue 1: Old APK Installed

**Symptom**: Google Sign-In button doesn't work, shows old UI
**Fix**: Uninstall old APK first

```bash
adb uninstall com.marketplace.deliveryapp
# Then install new APK
```

### Issue 2: "Session Expired" on Launch

**Symptom**: App immediately asks to login
**Cause**: Token from old APK expired
**Fix**: Login again with test credentials

### Issue 3: Maps Not Loading

**Symptom**: Gray screen instead of map
**Cause**: Google Maps API key or permissions
**Fix**: Already configured, restart app if needed

## 📊 Expected Behavior Summary

| Feature          | Status     | Notes                |
| ---------------- | ---------- | -------------------- |
| Email Login      | ✅ Working | Uses test account    |
| Google Sign-In   | ✅ Working | Auto-creates account |
| Navigation       | ✅ Working | Full turn-by-turn    |
| Voice Guidance   | ✅ Working | Announces turns      |
| GPS Tracking     | ✅ Working | Real-time location   |
| Auto Re-route    | ✅ Working | When off-course      |
| Token Refresh    | ✅ Working | Auto-renewal         |
| Order Management | ✅ Working | All CRUD operations  |

## 🚀 Production Deployment Checklist

Before releasing to Google Play:

- [ ] Update API_URL to production server
- [ ] Test on multiple Android versions
- [ ] Test on different screen sizes
- [ ] Verify all permissions requested
- [ ] Test offline mode
- [ ] Verify crash reporting
- [ ] Performance testing (battery, memory)
- [ ] Security audit (no exposed secrets)
- [ ] Update app version in app.json
- [ ] Generate signed release APK
- [ ] Test signed APK on real device
- [ ] Upload to Google Play Console

## 📝 Test Results Template

```
Test Date: _______________
Tester: _______________
Device: _______________
Android Version: _______________

Authentication Tests:
- Test 1 (Email Login): [ PASS / FAIL ]
- Test 2 (Error Handling): [ PASS / FAIL ]
- Test 3 (Google Sign-In): [ PASS / FAIL ]
- Test 4 (Google Error): [ PASS / FAIL ]

Navigation Tests:
- Test 5 (Basic Nav): [ PASS / FAIL ]
- Test 6 (Controls): [ PASS / FAIL ]
- Test 7 (Voice): [ PASS / FAIL ]
- Test 8 (GPS): [ PASS / FAIL ]
- Test 9 (Re-routing): [ PASS / FAIL ]
- Test 10 (UI): [ PASS / FAIL ]

Performance Tests:
- Test 11 (Token Refresh): [ PASS / FAIL ]
- Test 12 (Network Error): [ PASS / FAIL ]
- Test 13 (App Restart): [ PASS / FAIL ]

Dashboard Tests:
- Test 14 (Driver Dashboard): [ PASS / FAIL ]
- Test 15 (Order Actions): [ PASS / FAIL ]

Overall Status: [ PASS / FAIL ]
Notes: _______________________
```

## 🆘 Troubleshooting

### App Won't Install

```bash
# Clear package data
adb shell pm clear com.marketplace.deliveryapp

# Force stop if running
adb shell am force-stop com.marketplace.deliveryapp

# Uninstall and retry
adb uninstall com.marketplace.deliveryapp
adb install -r app-release.apk
```

### Can't See Logs

```bash
# View app logs
adb logcat | grep deliveryapp

# Clear and view fresh logs
adb logcat -c && adb logcat | grep -i "error\|deliveryapp"
```

### Backend Not Responding

```bash
# Check backend status
curl http://192.168.43.85:3002/api/v1/auth/login

# Restart backend
cd /Users/macbook/Desktop/delivery-app/new-alaba-marketplace
lsof -ti:3002 | xargs kill -9
pnpm start
```

## 📞 Support Contacts

- Backend logs: Terminal running `pnpm start`
- Frontend errors: `adb logcat`
- Network issues: Verify backend on http://192.168.43.85:3002
