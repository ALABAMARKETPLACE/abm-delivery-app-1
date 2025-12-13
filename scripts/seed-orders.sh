#!/bin/bash

# Seed Orders Script for Marketplace
# This script sends test orders to the marketplace API

echo "🌱 Seeding 5 test orders to marketplace..."
echo ""

# Base URL - Update this to match your backend
BASE_URL="http://localhost:3000/api"

# You need to replace this with a valid auth token
# Get it from: Login as a user, then check AsyncStorage or API response
AUTH_TOKEN="your_auth_token_here"

# Order 1: Electronics
echo "📦 Creating Order 1: Electronics..."
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "pickupLocation": {
      "address": "123 Market Street, Lagos Island, Lagos",
      "latitude": 6.4541,
      "longitude": 3.3947,
      "phone": "+2348012345671",
      "name": "Electronics Store"
    },
    "deliveryLocation": {
      "address": "45 Victoria Island Road, VI, Lagos",
      "latitude": 6.4281,
      "longitude": 3.4219,
      "phone": "+2348087654321",
      "name": "John Doe"
    },
    "items": [
      {
        "description": "Samsung Galaxy Phone",
        "quantity": 1,
        "weight": 0.5,
        "value": 250000
      }
    ],
    "totalAmount": 3500,
    "deliveryInstructions": "Handle with care. Call on arrival."
  }'
echo -e "\n"
sleep 1

# Order 2: Fashion
echo "📦 Creating Order 2: Fashion..."
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "pickupLocation": {
      "address": "78 Oshodi Market, Oshodi, Lagos",
      "latitude": 6.5451,
      "longitude": 3.3398,
      "phone": "+2348012345672",
      "name": "Fashion Boutique"
    },
    "deliveryLocation": {
      "address": "12 Lekki Phase 1, Lekki, Lagos",
      "latitude": 6.4474,
      "longitude": 3.4774,
      "phone": "+2348087654322",
      "name": "Sarah Johnson"
    },
    "items": [
      {
        "description": "Designer Handbag",
        "quantity": 1,
        "weight": 0.8,
        "value": 150000
      }
    ],
    "totalAmount": 4200,
    "deliveryInstructions": "Please deliver between 2pm - 5pm"
  }'
echo -e "\n"
sleep 1

# Order 3: Laptop
echo "📦 Creating Order 3: Laptop..."
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "pickupLocation": {
      "address": "56 Computer Village, Ikeja, Lagos",
      "latitude": 6.6018,
      "longitude": 3.3515,
      "phone": "+2348012345673",
      "name": "Tech Hub Store"
    },
    "deliveryLocation": {
      "address": "89 Surulere Way, Surulere, Lagos",
      "latitude": 6.4969,
      "longitude": 3.3612,
      "phone": "+2348087654323",
      "name": "Michael Chen"
    },
    "items": [
      {
        "description": "HP Laptop",
        "quantity": 1,
        "weight": 2.5,
        "value": 450000
      }
    ],
    "totalAmount": 5500,
    "deliveryInstructions": "Fragile electronics. No damage acceptable."
  }'
echo -e "\n"
sleep 1

# Order 4: Home Essentials
echo "📦 Creating Order 4: Home Essentials..."
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "pickupLocation": {
      "address": "34 Yaba Market, Yaba, Lagos",
      "latitude": 6.5150,
      "longitude": 3.3778,
      "phone": "+2348012345674",
      "name": "Home Essentials Store"
    },
    "deliveryLocation": {
      "address": "67 Ajah Estate, Ajah, Lagos",
      "latitude": 6.4674,
      "longitude": 3.5657,
      "phone": "+2348087654324",
      "name": "Amanda Wilson"
    },
    "items": [
      {
        "description": "Kitchen Blender",
        "quantity": 1,
        "weight": 2.0,
        "value": 35000
      }
    ],
    "totalAmount": 4000,
    "deliveryInstructions": "Leave with security if not home"
  }'
echo -e "\n"
sleep 1

# Order 5: Baby Items
echo "📦 Creating Order 5: Baby Items..."
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "pickupLocation": {
      "address": "90 Balogun Market, Lagos Island, Lagos",
      "latitude": 6.4550,
      "longitude": 3.3900,
      "phone": "+2348012345675",
      "name": "Baby World Store"
    },
    "deliveryLocation": {
      "address": "23 Ikoyi Crescent, Ikoyi, Lagos",
      "latitude": 6.4541,
      "longitude": 3.4316,
      "phone": "+2348087654325",
      "name": "Jennifer Brown"
    },
    "items": [
      {
        "description": "Baby Stroller",
        "quantity": 1,
        "weight": 8.0,
        "value": 120000
      }
    ],
    "totalAmount": 6500,
    "deliveryInstructions": "Large items. May need help with unloading."
  }'
echo -e "\n"

echo "✅ Done seeding 5 orders!"
echo ""
echo "⚠️  IMPORTANT: Update AUTH_TOKEN and BASE_URL in this script before running"
echo "📝 To use: chmod +x scripts/seed-orders.sh && ./scripts/seed-orders.sh"
