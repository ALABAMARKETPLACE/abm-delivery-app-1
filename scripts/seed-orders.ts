import { OrdersService } from "@/src/services/orders.service";

/**
 * Script to seed 5 test orders into the marketplace
 * Run with: npx ts-node scripts/seed-orders.ts
 *
 * Note: You must be logged in as a buyer to create orders
 */

const testOrders = [
  {
    pickupLocation: {
      address: "123 Market Street, Lagos Island, Lagos",
      latitude: 6.4541,
      longitude: 3.3947,
      phone: "+2348012345671",
      name: "Electronics Store",
    },
    deliveryLocation: {
      address: "45 Victoria Island Road, VI, Lagos",
      latitude: 6.4281,
      longitude: 3.4219,
      phone: "+2348087654321",
      name: "John Doe",
    },
    items: [
      {
        description: "Samsung Galaxy Phone",
        quantity: 1,
        weight: 0.5,
        value: 250000,
      },
      {
        description: "Phone Case and Screen Protector",
        quantity: 1,
        weight: 0.1,
        value: 5000,
      },
    ],
    totalAmount: 3500,
    paymentMethod: "card",
    deliveryInstructions: "Handle with care. Call on arrival.",
  },
  {
    pickupLocation: {
      address: "78 Oshodi Market, Oshodi, Lagos",
      latitude: 6.5451,
      longitude: 3.3398,
      phone: "+2348012345672",
      name: "Fashion Boutique",
    },
    deliveryLocation: {
      address: "12 Lekki Phase 1, Lekki, Lagos",
      latitude: 6.4474,
      longitude: 3.4774,
      phone: "+2348087654322",
      name: "Sarah Johnson",
    },
    items: [
      {
        description: "Designer Handbag",
        quantity: 1,
        weight: 0.8,
        value: 150000,
      },
      {
        description: "Leather Belt",
        quantity: 1,
        weight: 0.3,
        value: 25000,
      },
    ],
    totalAmount: 4200,
    paymentMethod: "card",
    deliveryInstructions: "Please deliver between 2pm - 5pm",
  },
  {
    pickupLocation: {
      address: "56 Computer Village, Ikeja, Lagos",
      latitude: 6.6018,
      longitude: 3.3515,
      phone: "+2348012345673",
      name: "Tech Hub Store",
    },
    deliveryLocation: {
      address: "89 Surulere Way, Surulere, Lagos",
      latitude: 6.4969,
      longitude: 3.3612,
      phone: "+2348087654323",
      name: "Michael Chen",
    },
    items: [
      {
        description: "HP Laptop",
        quantity: 1,
        weight: 2.5,
        value: 450000,
      },
      {
        description: "Wireless Mouse and Keyboard",
        quantity: 1,
        weight: 0.4,
        value: 15000,
      },
      {
        description: "Laptop Bag",
        quantity: 1,
        weight: 0.6,
        value: 12000,
      },
    ],
    totalAmount: 5500,
    paymentMethod: "card",
    deliveryInstructions: "Fragile electronics. No damage acceptable.",
  },
  {
    pickupLocation: {
      address: "34 Yaba Market, Yaba, Lagos",
      latitude: 6.515,
      longitude: 3.3778,
      phone: "+2348012345674",
      name: "Home Essentials Store",
    },
    deliveryLocation: {
      address: "67 Ajah Estate, Ajah, Lagos",
      latitude: 6.4674,
      longitude: 3.5657,
      phone: "+2348087654324",
      name: "Amanda Wilson",
    },
    items: [
      {
        description: "Kitchen Blender",
        quantity: 1,
        weight: 2.0,
        value: 35000,
      },
      {
        description: "Set of Cooking Pots",
        quantity: 1,
        weight: 3.5,
        value: 45000,
      },
    ],
    totalAmount: 4000,
    paymentMethod: "card",
    deliveryInstructions: "Leave with security if not home",
  },
  {
    pickupLocation: {
      address: "90 Balogun Market, Lagos Island, Lagos",
      latitude: 6.455,
      longitude: 3.39,
      phone: "+2348012345675",
      name: "Baby World Store",
    },
    deliveryLocation: {
      address: "23 Ikoyi Crescent, Ikoyi, Lagos",
      latitude: 6.4541,
      longitude: 3.4316,
      phone: "+2348087654325",
      name: "Jennifer Brown",
    },
    items: [
      {
        description: "Baby Stroller",
        quantity: 1,
        weight: 8.0,
        value: 120000,
      },
      {
        description: "Baby Car Seat",
        quantity: 1,
        weight: 5.0,
        value: 85000,
      },
      {
        description: "Baby Diaper Bag",
        quantity: 1,
        weight: 0.5,
        value: 15000,
      },
    ],
    totalAmount: 6500,
    paymentMethod: "card",
    deliveryInstructions: "Large items. May need help with unloading.",
  },
];

async function seedOrders() {
  console.log("🌱 Starting order seeding process...\n");

  // Note: You need to be logged in as a user/company to create orders
  // Make sure you have valid authentication token

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < testOrders.length; i++) {
    const order = testOrders[i];
    console.log(`📦 Creating order ${i + 1}/5...`);
    console.log(`   From: ${order.pickupLocation.name}`);
    console.log(`   To: ${order.deliveryLocation.name}`);
    console.log(`   Items: ${order.items.length}`);
    console.log(`   Amount: ₦${order.totalAmount.toLocaleString()}`);

    try {
      const response = await OrdersService.createOrder(order);

      if (response.success) {
        console.log(`   ✅ Success! Order ID: ${response.data?.id || "N/A"}\n`);
        successCount++;
      } else {
        console.log(`   ❌ Failed: ${response.message || "Unknown error"}\n`);
        failCount++;
      }
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.message || "Unknown error"}\n`);
      failCount++;
    }

    // Small delay between requests
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.log("\n" + "=".repeat(50));
  console.log("📊 Seeding Summary:");
  console.log(`   ✅ Success: ${successCount}`);
  console.log(`   ❌ Failed: ${failCount}`);
  console.log(`   📦 Total: ${testOrders.length}`);
  console.log("=".repeat(50) + "\n");

  if (successCount > 0) {
    console.log("🎉 Orders seeded successfully!");
    console.log("You can now test the pickup flow in the company dashboard.");
  } else {
    console.log("⚠️  No orders were created. Please check:");
    console.log("   1. You are logged in as a BUYER with valid credentials");
    console.log("   2. The API endpoint is correct and accessible");
    console.log("   3. Your user has permission to create orders");
    console.log("   4. The product ID exists in the marketplace");
  }
}

// Run the seeding function
seedOrders().catch((error) => {
  console.error("💥 Seeding failed with error:", error);
  process.exit(1);
});
