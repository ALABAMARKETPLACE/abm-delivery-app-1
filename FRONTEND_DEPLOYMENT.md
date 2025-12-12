# Frontend Deployment Guide

## Update API URL for Production Build

After deploying your backend to Render, follow these steps:

### Step 1: Get Your Backend URL

After deploying to Render, you'll receive a URL like:

```
https://alaba-marketplace-api.onrender.com
```

### Step 2: Update Production Environment File

Edit `.env.production` and replace `YOUR_RENDER_APP_NAME` with your actual app name:

```bash
# Example:
EXPO_PUBLIC_API_URL=https://alaba-marketplace-api.onrender.com/api/v1
EXPO_PUBLIC_SOCKET_URL=https://alaba-marketplace-api.onrender.com
```

### Step 3: Build APK with Production Environment

```bash
# Load production environment
cp .env.production .env

# Build for Android
eas build -p android --profile preview

# Or for production release
eas build -p android --profile production
```

### Step 4: Test the Build

Before sharing with users:

1. Install APK on test device
2. Try logging in
3. Test order fetching
4. Verify real-time updates work

## Important Notes

### Development vs Production

**Development (.env):**

- Uses local server: `http://192.168.43.85:3002`
- Good for testing on your local network
- Requires backend running on your computer

**Production (.env.production):**

- Uses hosted server: `https://your-app.onrender.com`
- Accessible from anywhere
- Backend always available (except cold starts on free tier)

### EAS Build Profiles

Your `eas.json` has three profiles:

1. **development** - For internal testing with dev client
2. **preview** - APK builds for testing (what you're using now)
3. **production** - For Google Play Store releases

### Quick Commands

```bash
# Switch to development (local backend)
cp .env.local .env  # or just use existing .env

# Switch to production (hosted backend)
cp .env.production .env

# Build preview APK
eas build -p android --profile preview

# Build production release
eas build -p android --profile production
```

## Workflow

1. **Develop locally**: Use `.env` with local backend
2. **Deploy backend**: Push to Render
3. **Update `.env.production`**: Add Render URL
4. **Build APK**: Use production environment
5. **Test**: Install and verify everything works
6. **Share**: Distribute APK to users

## Troubleshooting

### "Network Error" when opening app:

- Backend URL is wrong in `.env.production`
- Backend is not deployed yet
- Backend is experiencing cold start (wait 30-60 seconds on free tier)

### Login/API calls fail:

- Check backend health: `https://your-app.onrender.com/api/v1/health`
- Verify environment variables are correct
- Check backend logs on Render dashboard

### Real-time features not working:

- Socket URL is incorrect
- WebSocket connections may not work on free Render tier
- Consider upgrading Render plan or using different service for WebSockets

---

**You're ready to deploy!** 🚀
