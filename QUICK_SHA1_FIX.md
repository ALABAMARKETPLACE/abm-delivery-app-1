# Quick Action: Fix Google Sign-In Error 12500

## Your SHA1 Certificate

```
5E:60:2E:72:D4:D9:87:5C:E5:AA:D1:2D:79:5C:EB:F5:2E:7D:95:68
```

## What You Need To Do (5 Minutes)

### 1. Go to Google Cloud Console

- URL: https://console.cloud.google.com
- Select Project: "ABM Delivery App"
- Go to: APIs & Services → Credentials

### 2. Add Your SHA1

- Find: OAuth 2.0 Client ID (Android)
- Or Create: If it doesn't exist
- Add field: SHA-1 certificate fingerprint
- Paste: `5E:60:2E:72:D4:D9:87:5C:E5:AA:D1:2D:79:5C:EB:F5:2E:7D:95:68`
- Click: Save

### 3. Rebuild & Test

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app
pnpm expo run:android
```

Then test Google Sign-In on your device.

## What Was Fixed

✅ Generated missing debug keystore  
✅ Extracted correct SHA1 certificate  
✅ Updated app.json with correct SHA1  
✅ Enhanced error handling for error 12500

## Status

- Local setup: ✅ Complete
- Google Cloud: ⏳ Pending (your action)
- Expected result: Google Sign-In works 🎉

---

**Done?** Rebuild app and test Google Sign-In on device.  
**Still failing?** Check error code - if still 12500, SHA1 might not have saved in Google Cloud.
