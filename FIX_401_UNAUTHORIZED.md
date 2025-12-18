# Fix 401 Unauthorized Error - Driver Deliveries Not Loading

## Problem

```
ERROR ❌ Response error: {"status": 401, "url": "/drivers/my-deliveries"}
ERROR ❌ Response error: {"status": 401, "url": "/drivers/my-invitations"}
```

The app gets stuck on "Loading deliveries..." because the driver endpoint returns 401 (Unauthorized).

## Root Cause

The 401 error happens when:

1. User is logged in but JWT token is stale/invalid
2. Frontend token doesn't match backend user ID
3. Driver record doesn't exist for the logged-in user
4. AuthGuard rejects the request

## Solution

### Step 1: Clear Frontend Cache & App Data

On your Android device, completely clear the app:

```bash
# Option A: Via Device Settings
Settings → Apps → ABM Delivery App → Storage → Clear Cache & Clear Data

# Option B: Via Terminal
adb shell pm clear com.marketplace.deliveryapp
```

### Step 2: Close and Reopen App

1. Close the app completely (kill it from background)
2. Wait 5 seconds
3. Reopen the app
4. You'll be logged out

### Step 3: Login with Fresh Token

**Use these credentials** (from the seeder):

```
Email: driver1@example.com
Password: password123
```

Or:

```
Email: driver2@example.com
Password: password123
```

**What happens:**

- ✅ Fresh JWT token is issued
- ✅ Token includes correct user ID
- ✅ Backend JWT strategy finds the driver record
- ✅ Driver ID is added to user object
- ✅ 401 error goes away

### Step 4: Verify It Works

After login, you should see:

- ✅ "Loading deliveries..." completes
- ✅ 15 orders appear in the list
- ✅ No 401 errors in console
- ✅ "Fetch notifications error" is harmless (silently fails for 401)

---

## Why This Fixes It

**Before (Stale Token)**:

```
Browser local storage → Old token for old user ID
↓
Request sent to /drivers/my-deliveries with old token
↓
Backend JWT strategy looks up user by ID in token
↓
Driver record was deleted in reseed (not found)
↓
401 Unauthorized
```

**After (Fresh Login)**:

```
Clear app data → Remove old token
↓
User logs in fresh → New token created
↓
Token contains current user ID
↓
Backend JWT strategy finds user + driver record
↓
User object gets driverId added
↓
/drivers/my-deliveries returns 200 OK with orders
```

---

## Seeded Driver Credentials

**5 Driver accounts ready to use:**

| Email               | Password    | Status    |
| ------------------- | ----------- | --------- |
| driver1@example.com | password123 | ✅ Active |
| driver2@example.com | password123 | ✅ Active |
| driver3@example.com | password123 | ✅ Active |
| driver4@example.com | password123 | ✅ Active |
| driver5@example.com | password123 | ✅ Active |

**5 Buyer accounts:**

| Email              | Password    |
| ------------------ | ----------- |
| buyer1@example.com | password123 |
| buyer2@example.com | password123 |
| ...                | ...         |

---

## What's Available After Login

✅ **15 orders** created with:

- Delivery addresses
- Origin addresses
- Coordinates for navigation
- Status: "out_for_delivery"

✅ **All ready to test:**

- Orders listing
- Navigation
- Map routes
- Delivery tracking

---

## Quick Checklist

Before testing:

- [ ] Database reseeded ✅ (just did this)
- [ ] Backend server running ✅
- [ ] Frontend app running ✅
- [ ] Old app data cleared (do this now)
- [ ] Fresh login as driver (do this now)
- [ ] 401 errors gone (should be automatic)

---

## If Still Getting 401 After Fresh Login

**Troubleshooting:**

1. **Restart backend server**:

   ```bash
   # Stop current backend
   # Then restart
   cd /Users/macbook/Desktop/delivery-app/new-alaba-marketplace
   npm start
   ```

2. **Check backend logs** for JWT errors:

   ```
   Look for any "JWT" or "UnauthorizedException" in console
   ```

3. **Verify database connection**:

   ```bash
   # Make sure seeding completed without errors
   # "migrated (0.034s)" = success
   ```

4. **Try different driver account**:

   ```
   Email: driver2@example.com
   Password: password123
   ```

5. **Check token in frontend debugger**:
   ```
   Open browser/app debugger
   Look at localStorage/AsyncStorage
   Verify token is present
   ```

---

## Expected Console Output (After Fix)

```
✅ Login successful
✅ Token stored
✅ Navigating to: /driver-dashboard

📊 RootLayout - Token changed: true
📊 RootLayout - User role: driver

🌐 GET /drivers/my-deliveries for userId: [actual-user-id]
🌐 Resolved driverId: [actual-driver-id]
🌐 Returning 15 deliveries

✅ Orders loaded successfully
```

---

## Summary

| Step | Action                         | Result             |
| ---- | ------------------------------ | ------------------ |
| 1    | Clear app data                 | Old token removed  |
| 2    | Close & reopen                 | Clean slate        |
| 3    | Login fresh                    | New valid token    |
| 4    | Request /drivers/my-deliveries | 200 OK ✅          |
| 5    | Orders display                 | 15 deliveries show |

**Estimated time**: 2 minutes

**Status**: Ready to test! 🎉
