#!/bin/bash

# Simple script to seed test orders using curl
# Usage: ./scripts/seed-orders-simple.sh BUYER_AUTH_TOKEN

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

if [ -z "$1" ]; then
  echo -e "${RED}❌ Error: Please provide your BUYER authentication token${NC}"
  echo "Usage: $0 BUYER_AUTH_TOKEN"
  echo ""
  echo "⚠️  IMPORTANT: You must login as a BUYER (not company/driver) to create orders!"
  echo ""
  echo "To get your token:"
  echo "1. Login to the app as a BUYER user (buyer@mail.io / password)"
  echo "2. Check the console logs for 'Auth token found: eyJ...'"
  echo "3. Copy the token and run: $0 'YOUR_TOKEN'"
  exit 1
fi

AUTH_TOKEN="$1"
BASE_URL="http://192.168.43.85:3002/api/v1"

# Available products from marketplace
# 580aad73-af6a-42e7-be9c-37fecda992d2 - Product 1 (Home) - ₦1,838.20
# 033997c7-f718-4f10-8e86-943efe81946e - Product 2 (Phones) - ₦4,800.70
# 1ad2e700-20a6-439d-87fc-1906a261f267 - Product 3 (Electronics) - ₦3,200.00

echo -e "${YELLOW}🌱 Starting order seeding...${NC}\n"

# Order 1: Home Product
echo -e "${YELLOW}📦 Creating order 1/5: Home Product${NC}"
curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "productId": "580aad73-af6a-42e7-be9c-37fecda992d2",
    "quantity": 2,
    "deliveryAddress": "45 Victoria Island Road, VI, Lagos"
  }' | python3 -m json.tool 2>/dev/null || echo "Request sent"
echo -e "\n"
sleep 1

# Order 2: Phone Product
echo -e "${YELLOW}📦 Creating order 2/5: Phone Product${NC}"
curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "productId": "033997c7-f718-4f10-8e86-943efe81946e",
    "quantity": 1,
    "deliveryAddress": "12 Lekki Phase 1, Lekki, Lagos"
  }' | python3 -m json.tool 2>/dev/null || echo "Request sent"
echo -e "\n"
sleep 1

# Order 3: Electronics Product
echo -e "${YELLOW}📦 Creating order 3/5: Electronics Product${NC}"
curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "productId": "1ad2e700-20a6-439d-87fc-1906a261f267",
    "quantity": 1,
    "deliveryAddress": "89 Surulere Way, Surulere, Lagos"
  }' | python3 -m json.tool 2>/dev/null || echo "Request sent"
echo -e "\n"
sleep 1

# Order 4: Another Home Product
echo -e "${YELLOW}📦 Creating order 4/5: Home Product (x3)${NC}"
curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "productId": "580aad73-af6a-42e7-be9c-37fecda992d2",
    "quantity": 3,
    "deliveryAddress": "67 Ajah Estate, Ajah, Lagos"
  }' | python3 -m json.tool 2>/dev/null || echo "Request sent"
echo -e "\n"
sleep 1

# Order 5: Mixed Order
echo -e "${YELLOW}📦 Creating order 5/5: Phone Product (x2)${NC}"
curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -d '{
    "productId": "033997c7-f718-4f10-8e86-943efe81946e",
    "quantity": 2,
    "deliveryAddress": "23 Ikoyi Crescent, Ikoyi, Lagos"
  }' | python3 -m json.tool 2>/dev/null || echo "Request sent"
echo -e "\n"

echo -e "${GREEN}✅ Seeding complete!${NC}"
echo -e "${GREEN}Check your marketplace orders - they should appear as 'pending' first.${NC}"
echo -e "${YELLOW}Next steps:${NC}"
echo -e "  1. Login as SELLER to accept the orders"
echo -e "  2. Login as COMPANY to see orders in pickup management"
echo -e "  3. Assign orders to drivers"
