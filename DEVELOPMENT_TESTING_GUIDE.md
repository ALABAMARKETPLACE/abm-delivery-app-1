# 🧪 Development Testing Guide - Navigation & Tracking

## ✅ Backend Status

**Backend Running:** http://192.168.43.85:3002  
**Process ID:** 14573  
**All Tracking Endpoints:** ✅ Registered & Working

---

## 📱 Mobile Device Setup

### 1. **Network Configuration**

- **Local IP:** `192.168.43.85`
- **Backend URL:** `http://192.168.43.85:3002`
- **Ensure device and computer are on same WiFi network**

### 2. **Start Development Server**

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app
npx expo start --dev-client --android
```

### 3. **Install App on Device**

```bash
# If APK exists
adb install -r build-1765572759295.apk

# Or build fresh
npx expo run:android --device
```

---

## 🧪 Test Scenarios

### **Test 1: Login & Authentication**

1. Open app on device
2. Login with:
   - **Email:** `driver@test.com`
   - **Password:** `test123456`
3. ✅ Should see driver dashboard

### **Test 2: Real-Time GPS Tracking**

1. Accept a delivery order
2. Enable location permissions
3. App should send GPS updates every 5 seconds to:
   ```
   POST /api/v1/tracking/location/update
   ```
4. Check backend logs - should see location updates

### **Test 3: Turn-by-Turn Navigation**

1. Tap "Navigate" button on order
2. Should open navigation screen
3. Features to verify:
   - ✅ Route displayed on map
   - ✅ Turn-by-turn instructions
   - ✅ Voice guidance
   - ✅ GPS blue dot following you
   - ✅ Auto re-routing when off-course
   - ✅ Distance & ETA updates

### **Test 4: Background Location Tracking**

1. Start navigation
2. Minimize app
3. Location should continue updating (background permission required)
4. Check backend - location updates should persist

### **Test 5: Order Status Updates**

1. **Package Receipt:**
   - Enter barcode (6-8 chars): `C42703CA`
   - Should update to "picked_up"
2. **Out for Delivery:**
   - Mark as "Out for Delivery"
   - Should trigger location tracking
3. **Delivery Confirmation:**
   - Enter delivery code (10 chars): `806D181D48`
   - Should complete delivery

---

## 📊 Backend Tracking Endpoints Tested

### ✅ **Working Endpoints:**

```bash
# 1. Update Driver Location (Real-time GPS)
curl -X POST http://192.168.43.85:3002/api/v1/tracking/location/update \
  -H "Content-Type: application/json" \
  -d '{
    "driverId": "265aca43-ee9b-4a11-b594-6c541f1af6d6",
    "latitude": 6.5244,
    "longitude": 3.3792,
    "accuracy": 10,
    "heading": 45,
    "speed": 15.2,
    "address": "Lagos, Nigeria"
  }'

# Response:
{
  "success": true,
  "data": {
    "driverId": "265aca43-ee9b-4a11-b594-6c541f1af6d6",
    "latitude": 6.5244,
    "longitude": 3.3792,
    "accuracy": 10,
    "heading": 45,
    "speed": 15.2,
    "lastUpdated": "2025-12-13T19:54:27.989Z"
  }
}

# 2. Get Driver Location
curl http://192.168.43.85:3002/api/v1/tracking/driver/265aca43-ee9b-4a11-b594-6c541f1af6d6/location

# 3. Get All Active Driver Locations
curl http://192.168.43.85:3002/api/v1/tracking/company/drivers/locations

# 4. Start Tracking Session
curl -X POST http://192.168.43.85:3002/api/v1/tracking/start \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order-uuid-here",
    "driverId": "265aca43-ee9b-4a11-b594-6c541f1af6d6"
  }'

# 5. Stop Tracking
curl -X POST http://192.168.43.85:3002/api/v1/tracking/stop \
  -H "Content-Type: application/json" \
  -d '{"orderId": "order-uuid-here"}'

# 6. Get Order Tracking Details
curl http://192.168.43.85:3002/api/v1/tracking/order/{orderId}/details

# 7. Get Driver Location History
curl http://192.168.43.85:3002/api/v1/tracking/driver/{driverId}/history?limit=100
```

---

## 🔍 Monitoring & Debugging

### **1. Watch Backend Logs**

```bash
# In terminal where backend is running
# Should see:
Executing (default): INSERT INTO "driver_locations" ...
```

### **2. Monitor Device Logs**

```bash
adb logcat | grep -i "navigation\|tracking\|gps"
```

### **3. Check Metro Bundler**

```bash
# Should show device connected and no errors
```

### **4. Test Database Updates**

```bash
# Check if location is being saved
psql -d your_database -c "SELECT * FROM driver_locations ORDER BY updatedAt DESC LIMIT 5;"
```

---

## 🐛 Troubleshooting

### **Issue: Location not updating**

- ✅ Check location permissions granted
- ✅ Verify GPS is enabled on device
- ✅ Confirm device and computer on same network
- ✅ Check backend logs for incoming requests

### **Issue: Navigation not starting**

- ✅ Google Maps API key configured
- ✅ Location permissions granted
- ✅ Check console for errors
- ✅ Verify destination coordinates are valid

### **Issue: App not connecting to backend**

- ✅ Check backend is running: `lsof -ti:3002`
- ✅ Verify IP address matches in `.env`
- ✅ Ping backend from device: `http://192.168.43.85:3002/api/v1/health`
- ✅ Check firewall settings

### **Issue: Voice guidance not working**

- ✅ Check device volume
- ✅ Verify expo-speech is installed
- ✅ Check microphone/audio permissions

---

## 📝 Expected Flow

```
1. Driver logs in
   └─> GET /api/v1/auth/login

2. Driver accepts order
   └─> POST /api/v1/tracking/start

3. Driver starts navigation
   └─> Every 5 seconds: POST /api/v1/tracking/location/update
   └─> Location stored in driver_locations table
   └─> Tracking history in trackings table

4. Driver delivers package
   └─> POST /api/v1/orders/{orderId}/confirm-delivery
   └─> POST /api/v1/tracking/stop

5. Admin/Buyer checks location
   └─> GET /api/v1/tracking/driver/{driverId}/location
   └─> GET /api/v1/tracking/order/{orderId}/details
```

---

## ✅ Success Criteria

- [ ] Login successful with driver credentials
- [ ] GPS location updates every 5 seconds
- [ ] Navigation shows turn-by-turn directions
- [ ] Voice guidance announces turns
- [ ] Blue dot follows device movement
- [ ] Backend receives and stores location updates
- [ ] Auto re-routing works when off-course
- [ ] Background tracking continues when app minimized
- [ ] Order status updates successfully
- [ ] Delivery confirmation works

---

## 📊 Performance Metrics

- **GPS Update Frequency:** Every 5 seconds
- **Location Accuracy:** ±10 meters
- **Backend Response Time:** <200ms
- **Network Latency:** <500ms (WiFi)
- **Battery Impact:** Monitor during testing

---

## 🚀 Next Steps After Testing

1. **Deploy to Production:**
   - Build production APK
   - Configure production backend URL
   - Test with real-world deliveries

2. **Enhancements:**
   - Add offline mode support
   - Implement route optimization
   - Add traffic data integration
   - Battery optimization

3. **Monitoring:**
   - Set up analytics
   - Error tracking
   - Performance monitoring
   - User feedback collection

---

## 📞 Test Credentials

**Driver Account:**

- Email: `driver@test.com`
- Password: `test123456`
- Driver ID: `265aca43-ee9b-4a11-b594-6c541f1af6d6`

**Backend:**

- URL: `http://192.168.43.85:3002`
- Swagger Docs: `http://192.168.43.85:3002/api/docs`
- Health Check: `http://192.168.43.85:3002/api/v1/health`

---

## 🎯 Ready to Test!

**Status:** ✅ All systems operational  
**Backend:** ✅ Running with all endpoints  
**Frontend:** ✅ Development server ready  
**Device:** ✅ Connected (emulator-5554)

**Start testing by:**

1. Opening the app on your device
2. Logging in with test credentials
3. Accepting a delivery order
4. Starting navigation
5. Monitoring GPS updates in backend logs

Good luck! 🚀
