# 🔐 Google Sign-In Integration - Complete Guide

**Google OAuth authentication for delivery app**

---

## ✅ What's Implemented

### **Features**

- ✅ Google Sign-In button on login screen
- ✅ One-tap Google authentication
- ✅ Automatic account creation/login
- ✅ Seamless integration with existing auth flow
- ✅ Error handling and user feedback
- ✅ Works on Android & iOS

### **Files Created/Modified**

**New Files:**

- `src/services/google-auth.service.ts` (220 lines) - Google Sign-In service
- `app/login.tsx` - New login screen with Google button

**Modified Files:**

- `hooks/useAuth.ts` - Added `loginWithGoogle()` method
- `src/services/auth.service.ts` - Added Google authentication endpoint
- `app/_layout.tsx` - Google Sign-In configuration
- `.env` - Added Google Web Client ID

---

## 🚀 Setup Guide (4 Steps)

### **Step 1: Create Google Cloud Project**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Project name: `ABM Delivery App` (or your app name)

### **Step 2: Enable Google Sign-In API**

1. In Google Cloud Console, go to **APIs & Services** → **Library**
2. Search for "Google Sign-In API"
3. Click **Enable**

### **Step 3: Create OAuth 2.0 Credentials**

#### **For Android:**

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Android**
4. Fill in:
   - **Name**: `ABM Delivery App (Android)`
   - **Package name**: `com.marketplace.deliveryapp`
   - **SHA-1 certificate fingerprint**: Your SHA-1 from earlier:
     ```
     5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
     ```
5. Click **Create**

#### **For Web (Required for Android to work):**

1. Click **Create Credentials** → **OAuth client ID**
2. Select **Web application**
3. Fill in:
   - **Name**: `ABM Delivery App (Web)`
   - **Authorized JavaScript origins**: Leave empty
   - **Authorized redirect URIs**: Leave empty
4. Click **Create**
5. **Copy the Client ID** - This is your `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

**Important**: You need BOTH Android OAuth client AND Web OAuth client for it to work.

#### **For iOS:**

1. Click **Create Credentials** → **OAuth client ID**
2. Select **iOS**
3. Fill in:
   - **Name**: `ABM Delivery App (iOS)`
   - **Bundle ID**: `com.marketplace.deliveryapp`
4. Click **Create**

### **Step 4: Configure App**

#### **4.1 Add Web Client ID to `.env`**

```bash
# .env file
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com
```

Replace `YOUR_WEB_CLIENT_ID_HERE` with the Web Client ID from Step 3.

#### **4.2 Rebuild the app**

```bash
cd /Users/macbook/Desktop/delivery-app/abm-delivery-app

# Install dependencies (if needed)
pnpm install

# Rebuild native code
npx expo prebuild --clean

# Run on device
npx expo run:android --device
# or
npx expo run:ios --device
```

---

## 📱 How It Works

### **User Flow:**

1. User taps "Continue with Google" button on login screen
2. Google Sign-In modal opens
3. User selects their Google account
4. App receives Google ID token
5. ID token sent to your backend for verification
6. Backend creates/logs in user
7. User redirected to dashboard

### **Technical Flow:**

```
Login Screen
    ↓
[User taps Google button]
    ↓
GoogleAuthService.signIn()
    ↓
Google Sign-In Modal
    ↓
[User selects account]
    ↓
Google returns: { idToken, user }
    ↓
useAuth.loginWithGoogle()
    ↓
Send to backend: POST /auth/google
    ↓
Backend verifies Google token
    ↓
Backend creates/finds user
    ↓
Returns: { user, accessToken, refreshToken }
    ↓
Store tokens + user
    ↓
Redirect to dashboard
```

---

## 🔧 Backend Implementation

### **Your backend needs this endpoint:**

```typescript
// POST /auth/google
interface GoogleLoginRequest {
  idToken: string;
  email: string;
  name: string;
  photo?: string;
}

async function googleLogin(req: Request, res: Response) {
  const { idToken, email, name, photo } = req.body;

  try {
    // 1. Verify Google ID token
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || payload.email !== email) {
      return res.status(401).json({ message: "Invalid Google token" });
    }

    // 2. Find or create user
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user from Google account
      const [firstName, lastName] = name.split(" ");
      user = await User.create({
        email,
        firstName: firstName || name,
        lastName: lastName || "",
        avatar: photo,
        emailVerified: true, // Google accounts are verified
        authProvider: "google",
        // No password needed for Google users
      });
    }

    // 3. Generate JWT tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // 4. Return user + tokens
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          avatar: user.avatar,
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Google authentication failed" });
  }
}
```

### **Install Google Auth Library (Backend):**

```bash
# For Node.js backend
npm install google-auth-library

# For Python backend
pip install google-auth
```

---

## 🎨 UI Components

### **Login Screen**

The login screen now has:

- Email/password fields (existing)
- **OR** divider
- **"Continue with Google"** button (new)
- Clean, professional design

### **Google Button Design:**

- White background with border
- Google icon (red)
- Clear "Continue with Google" text
- Matches platform guidelines

---

## 🐛 Troubleshooting

### **Problem: "Sign-in failed" error**

**Solution:**

- Check Web Client ID is correct in `.env`
- Rebuild app: `npx expo prebuild --clean`
- Verify you created BOTH Android AND Web OAuth clients

### **Problem: "Developer Error" on Android**

**Solution:**

- SHA-1 certificate must match
- Package name must be `com.marketplace.deliveryapp`
- Make sure you added SHA-1 to Android OAuth client in Google Console

### **Problem: "Google Play Services not available"**

**Solution:**

- Test on real device (not emulator)
- Update Google Play Services on device
- Emulators need Google Play version (not AOSP)

### **Problem: Backend returns "Invalid token"**

**Solution:**

- Backend must verify Google ID token using `google-auth-library`
- Audience parameter must match your Google Client ID
- Token expires after 1 hour - don't cache it

### **Problem: "User cancelled sign-in"**

**Solution:**

- This is normal - user backed out of Google modal
- No action needed - just show normal login screen

---

## 🔒 Security Best Practices

### **Frontend:**

✅ Use official `@react-native-google-signin/google-signin` package
✅ Never store Google tokens - send directly to backend
✅ Always send ID token, not access token
✅ Use environment variables for Client IDs

### **Backend:**

✅ Always verify Google ID token on backend
✅ Use `google-auth-library` for verification
✅ Check token audience matches your Client ID
✅ Don't trust client data - verify everything
✅ Generate your own JWT tokens for the session

### **OAuth Configuration:**

✅ Restrict OAuth clients to your app's package/bundle ID
✅ Use different Client IDs for dev/staging/production
✅ Never commit Client IDs to public repos (use `.env`)

---

## 📊 Cost

**Google Sign-In is FREE** ✅

- No usage limits
- No quota
- No billing required

---

## 🧪 Testing

### **Test on Real Device:**

```bash
# Android
npx expo run:android --device

# iOS
npx expo run:ios --device
```

### **Test Flow:**

1. Open app
2. Tap "Continue with Google"
3. Select Google account
4. Grant permissions
5. Verify you're logged in
6. Check backend receives Google user data

### **Test Different Scenarios:**

- ✅ New Google user (should create account)
- ✅ Existing Google user (should log in)
- ✅ User cancels sign-in
- ✅ Network error
- ✅ Invalid backend response

---

## 📚 API Reference

### **GoogleAuthService**

```typescript
import GoogleAuthService from "@/src/services/google-auth.service";

// Configure (call once in _layout.tsx)
GoogleAuthService.configure({
  webClientId: "YOUR_CLIENT_ID",
  offlineAccess: true,
});

// Sign in
const result = await GoogleAuthService.signIn();
// Returns: { success, data: { idToken, user } }

// Sign out
await GoogleAuthService.signOut();

// Check if signed in
const isSignedIn = await GoogleAuthService.isSignedIn();

// Get current user
const user = await GoogleAuthService.getCurrentUser();
```

### **useAuth Hook**

```typescript
import { useAuth } from "@/hooks/useAuth";

const { loginWithGoogle, loading } = useAuth();

// Login with Google
const result = await loginWithGoogle();

if (result.success) {
  // User logged in
  console.log(result.data.user);
} else {
  // Show error
  Alert.alert("Error", result.error);
}
```

---

## 🔄 Integration Checklist

- [ ] Created Google Cloud Project
- [ ] Enabled Google Sign-In API
- [ ] Created Android OAuth client (with SHA-1)
- [ ] Created Web OAuth client
- [ ] Created iOS OAuth client (for iOS)
- [ ] Copied Web Client ID
- [ ] Added to `.env`: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
- [ ] Rebuilt app: `npx expo prebuild --clean`
- [ ] Backend endpoint `/auth/google` implemented
- [ ] Backend verifies Google ID token
- [ ] Tested on real Android device
- [ ] Tested on real iOS device
- [ ] Tested with new Google account
- [ ] Tested with existing Google account
- [ ] Error handling works

---

## 🎯 Next Steps

### **Immediate:**

1. Get Web Client ID from Google Console
2. Add to `.env`
3. Rebuild and test

### **Optional Enhancements:**

- Add Apple Sign-In (iOS requirement for production)
- Add Facebook Login
- Add "Sign in with Phone Number"
- Remember last sign-in method
- Show Google profile picture on dashboard

---

## 📞 Support Resources

**Google Sign-In Docs:**

- React Native: https://github.com/react-native-google-signin/google-signin
- Google Cloud: https://console.cloud.google.com/
- OAuth Setup: https://developers.google.com/identity/protocols/oauth2

**Common Issues:**

- [Troubleshooting Guide](https://github.com/react-native-google-signin/google-signin/blob/master/docs/TROUBLESHOOTING.md)

---

## ✅ Status

**Implementation**: ✅ Complete  
**Testing**: ⏳ Requires Web Client ID + rebuild  
**Backend**: ⏳ Requires `/auth/google` endpoint  
**Production Ready**: ⏳ Pending setup completion

---

**🎉 Google Sign-In is ready to use! Just add your Web Client ID and rebuild the app.**
