#!/bin/bash
echo "🔑 Getting Android SHA-1 Certificate Fingerprint..."
echo ""

# Check if android folder exists
if [ ! -d "./android" ]; then
    echo "⚠️  Android folder not found. Run 'npx expo prebuild' first."
    exit 1
fi

cd android

# Run gradle task to get signing report
./gradlew signingReport 2>/dev/null | grep "SHA1:" | head -1

echo ""
echo "✅ Copy the SHA1 value above and add it to Google Cloud Console"
