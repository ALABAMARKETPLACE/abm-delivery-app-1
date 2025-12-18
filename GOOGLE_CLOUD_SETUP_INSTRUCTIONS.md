# Google Cloud Console Setup - Android SHA1 Registration

**Status**: 🔴 Action Required  
**Your Debug SHA1**: `5E:60:2E:72:D4:D9:87:5C:E5:AA:D1:2D:79:5C:EB:F5:2E:7D:95:68`  
**Updated in app.json**: ✅ Yes

---

## What You Need To Do

Your app's SHA1 certificate has now been:

1. ✅ Generated locally (was missing before)
2. ✅ Updated in app.json
3. ⏳ **Still needs to be added to Google Cloud Console**

---

## Step-by-Step: Add SHA1 to Google Cloud Console

### Step 1: Go to Google Cloud Console

- Open: https://console.cloud.google.com
- Login with your Google account

### Step 2: Select Your Project

- Click on the project dropdown at the top
- Select: **"ABM Delivery App"** (or your project name)

### Step 3: Navigate to OAuth Credentials

- Go to: **APIs & Services → Credentials**
- Look for: **"OAuth 2.0 Client IDs"**

### Step 4: Check for Android Credential

- Look for a credential with "Android" in the name
- If you see it, click to edit
- If you don't see one, create one:

#### Option A: Edit Existing Android Credential

1. Click on the Android OAuth 2.0 Client ID
2. Scroll down to find: **"SHA-1 certificate fingerprints"**
3. Add your SHA1: `5E:60:2E:72:D4:D9:87:5C:E5:AA:D1:2D:79:5C:EB:F5:2E:7D:95:68`
4. Click **Save**

#### Option B: Create New Android Credential (if none exists)

1. Click **+ Create Credentials**
2. Choose: **OAuth 2.0 Client ID**
3. Select Application Type: **Android**
4. Fill in:
   - **Package name**: `com.marketplace.deliveryapp`
   - **SHA-1 certificate fingerprint**: `5E:60:2E:72:D4:D9:87:5C:E5:AA:D1:2D:79:5C:EB:F5:2E:7D:95:68`
5. Click **Create**

### Step 5: Get Your Web Client ID (Important!)

- After creating/editing Android credential, find the **Web OAuth 2.0 Client ID**
- Copy the **Client ID** value
- This goes in your `.env` file as `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

### Step 6: Update .env (if needed)

```bash
# In .env file:
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=YOUR_WEB_CLIENT_ID_FROM_GOOGLE_CLOUD
```

---

## Verification Checklist

- [ ] Went to Google Cloud Console
- [ ] Selected "ABM Delivery App" project
- [ ] Found OAuth credentials section
- [ ] Found or created Android credential
- [ ] Added SHA1: `5E:60:2E:72:D4:D9:87:5C:E5:AA:D1:2D:79:5C:EB:F5:2E:7D:95:68`
- [ ] Saved the configuration
- [ ] Got Web Client ID
- [ ] Updated .env (if EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID was missing)

---

## After Configuration

Once you've added the SHA1 to Google Cloud Console:

1. **Rebuild the app**:

   ```bash
   cd /Users/macbook/Desktop/delivery-app/abm-delivery-app
   pnpm expo run:android
   ```

2. **Test Google Sign-In**:
   - Open app on device
   - Tap "Sign in with Google"
   - Expected: Should work now or show a different error

3. **If it still fails**:
   - Check error code (12500 vs different)
   - If 12500 still appears: SHA1 might not have saved
   - Try clearing Google Play Services cache on device

---

## Your Configuration Summary

| Item                | Value                                                         |
| ------------------- | ------------------------------------------------------------- |
| App Package         | `com.marketplace.deliveryapp`                                 |
| Debug SHA1          | `5E:60:2E:72:D4:D9:87:5C:E5:AA:D1:2D:79:5C:EB:F5:2E:7D:95:68` |
| app.json Updated    | ✅ Yes                                                        |
| Google Cloud Action | ⏳ Pending                                                    |
| .env Check          | ⏳ Verify Web Client ID                                       |

---

## Troubleshooting

**Q: I can't find the OAuth credentials**
A: Make sure you're in the right project. Click project dropdown → select "ABM Delivery App"

**Q: I don't see an Android credential**
A: Create one using Option B above. Make sure to select "Android" as the application type.

**Q: What's the difference between Web and Android credentials?**
A:

- **Web credential**: Used for backend/frontend communication (store Client ID in .env)
- **Android credential**: Used by Android app to authenticate with Google Play Services (uses SHA1)

**Q: After adding SHA1, should I rebuild?**
A: Yes, rebuild with `pnpm expo run:android` to apply the changes

---

**Next Step**: Add SHA1 to Google Cloud Console, then rebuild and test.
