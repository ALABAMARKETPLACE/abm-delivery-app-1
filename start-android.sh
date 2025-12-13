#!/bin/bash

echo "🚀 Starting Android Development Environment"
echo "========================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if emulator is running
echo -e "${BLUE}📱 Checking emulator status...${NC}"
EMULATOR_STATUS=$(adb devices | grep "emulator" | awk '{print $2}')

if [ -z "$EMULATOR_STATUS" ]; then
    echo -e "${YELLOW}⚠️  No emulator running. Starting emulator...${NC}"
    ~/Library/Android/sdk/emulator/emulator -avd Medium_Phone_API_36.1 > /dev/null 2>&1 &
    echo -e "${BLUE}⏳ Waiting for emulator to boot (this may take 1-2 minutes)...${NC}"
    
    # Wait up to 2 minutes for emulator to be ready
    for i in {1..40}; do
        sleep 3
        STATUS=$(adb devices | grep "emulator" | awk '{print $2}')
        if [ "$STATUS" = "device" ]; then
            echo -e "${GREEN}✅ Emulator is ready!${NC}"
            break
        fi
        echo -n "."
    done
    echo ""
elif [ "$EMULATOR_STATUS" = "offline" ]; then
    echo -e "${YELLOW}⏳ Emulator is booting... waiting...${NC}"
    for i in {1..40}; do
        sleep 3
        STATUS=$(adb devices | grep "emulator" | awk '{print $2}')
        if [ "$STATUS" = "device" ]; then
            echo -e "${GREEN}✅ Emulator is ready!${NC}"
            break
        fi
        echo -n "."
    done
    echo ""
else
    echo -e "${GREEN}✅ Emulator is already running!${NC}"
fi

echo ""
echo -e "${BLUE}🚀 Starting Expo development server...${NC}"
echo ""
npx expo start --android
