#!/bin/bash
# Quick Start Script for Login & Auth System
# Run this to get started immediately

echo "🚀 React Native Expo Login System - Quick Start"
echo "=================================================="
echo ""

# Check if in correct directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: Run this script from the abm-delivery-app directory"
  exit 1
fi

echo "✅ Found project directory"
echo ""

# Check dependencies
echo "📦 Checking dependencies..."
npm list react-hook-form zod @hookform/resolvers @react-native-async-storage/async-storage > /dev/null 2>&1

if [ $? -eq 0 ]; then
  echo "✅ All dependencies installed"
else
  echo "⚠️  Some dependencies missing. Installing..."
  npm install react-hook-form zod @hookform/resolvers @react-native-async-storage/async-storage
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📁 Files created:"
echo "  • app/login.tsx - Login screen"
echo "  • app/signup.tsx - Sign-up screen"
echo "  • hooks/useAuth.ts - Authentication hook"
echo "  • lib/schemas.ts - Zod validation schemas"
echo "  • app/_layout.tsx - Updated root layout"
echo ""
echo "📖 Documentation:"
echo "  • LOGIN_SETUP.md - Complete setup guide"
echo "  • SETUP_SUMMARY.md - Quick reference"
echo "  • AUTH_REFERENCE.md - Technical reference"
echo "  • VERIFICATION.md - Verification checklist"
echo ""
echo "🚀 To start development:"
echo "  1. Run: npm start"
echo "  2. Press 'a' for Android or 'i' for iOS"
echo ""
echo "🧪 To test the login:"
echo "  1. See login screen"
echo "  2. Enter any email and 6+ char password"
echo "  3. Click login (uses mock auth)"
echo "  4. Should redirect to home screen"
echo ""
echo "🔌 To connect your API:"
echo "  1. Edit: hooks/useAuth.ts"
echo "  2. Replace mock API endpoint with yours"
echo "  3. Test with your backend"
echo ""
echo "✨ All set! Happy coding!"
echo ""
