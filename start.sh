#!/bin/bash

# Delivery App Quick Start Script

echo "🚀 ABM Delivery App - Quick Start"
echo "=================================="
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
  echo ""
fi

# Check if .env.local exists for API configuration
if [ ! -f ".env.local" ]; then
  echo "⚙️  Creating .env.local with default values..."
  cat > .env.local << EOF
EXPO_PUBLIC_API_URL=http://192.168.43.85:3002/api
EXPO_PUBLIC_SOCKET_URL=http://192.168.43.85:3002
EOF
  echo "✅ Created .env.local - Update with your API URL if needed"
  echo ""
fi

echo "📱 Starting Expo development server..."
echo ""
echo "Available options:"
echo "  - Press 'w' to open in web"
echo "  - Press 'a' to open in Android emulator"
echo "  - Press 'i' to open in iOS simulator"
echo "  - Scan QR code with Expo Go app on your phone"
echo ""
echo "🎨 To view the Preview Mode:"
echo "  - Web: Open http://localhost:8081/preview"
echo "  - Mobile: Navigate to preview route in app"
echo ""

npm start
