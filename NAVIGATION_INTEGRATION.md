# 🚀 Quick Integration Example

**Add navigation to your existing delivery/order screens in 3 steps**

---

## Example 1: Add to Order Details Screen

```typescript
// screens/OrderDetailsScreen.tsx (or wherever you show order details)

import { useNavigationLauncher } from "@/src/hooks/useNavigationLauncher";
import { TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

function OrderDetailsScreen({ order }) {
  const { launchNavigation } = useNavigationLauncher();

  const handleStartNavigation = async () => {
    // Your order object should have delivery coordinates
    await launchNavigation({
      latitude: order.deliveryLatitude,     // Replace with your field name
      longitude: order.deliveryLongitude,   // Replace with your field name
      address: order.deliveryAddress,
      orderId: order.id,
    });
  };

  return (
    <View>
      {/* Your existing order UI */}
      <Text>Order #{order.id}</Text>
      <Text>{order.deliveryAddress}</Text>

      {/* ADD THIS BUTTON */}
      <TouchableOpacity
        onPress={handleStartNavigation}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: "#4285F4",
          padding: 16,
          borderRadius: 12,
        }}
      >
        <Ionicons name="navigate" size={24} color="#fff" />
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
          Start Navigation
        </Text>
      </TouchableOpacity>
    </View>
  );
}
```

---

## Example 2: Add to Active Deliveries List

```typescript
// screens/ActiveDeliveriesScreen.tsx

import { useNavigationLauncher } from "@/src/hooks/useNavigationLauncher";
import { FlatList, TouchableOpacity, Text, View } from "react-native";

function ActiveDeliveriesScreen({ deliveries }) {
  const { launchNavigation } = useNavigationLauncher();

  const navigateToDelivery = async (delivery) => {
    await launchNavigation({
      latitude: delivery.destinationLat,
      longitude: delivery.destinationLng,
      address: delivery.address,
      orderId: delivery.orderId,
    });
  };

  return (
    <FlatList
      data={deliveries}
      renderItem={({ item }) => (
        <View style={{ padding: 16, borderBottomWidth: 1 }}>
          <Text>Order: {item.orderId}</Text>
          <Text>{item.address}</Text>

          {/* ADD THIS BUTTON */}
          <TouchableOpacity
            onPress={() => navigateToDelivery(item)}
            style={{
              marginTop: 8,
              padding: 12,
              backgroundColor: "#4285F4",
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "#fff", textAlign: "center" }}>
              🚗 Navigate
            </Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}
```

---

## Example 3: Add to Tracking Screen (Real-Time Tracking)

```typescript
// screens/OrderTrackingScreen.tsx

import { useNavigationLauncher } from "@/src/hooks/useNavigationLauncher";
import { TouchableOpacity, Text } from "react-native";
import MapView, { Marker } from "react-native-maps";

function OrderTrackingScreen({ order, driverLocation }) {
  const { launchNavigation } = useNavigationLauncher();

  const navigateToCustomer = async () => {
    await launchNavigation({
      latitude: order.customerLat,
      longitude: order.customerLng,
      address: order.customerAddress,
      orderId: order.id,
    });
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Your existing map */}
      <MapView style={{ flex: 1 }}>
        <Marker coordinate={driverLocation} title="Driver" />
        <Marker coordinate={order.customerLocation} title="Customer" />
      </MapView>

      {/* ADD THIS BUTTON */}
      <View style={{ position: "absolute", bottom: 20, left: 20, right: 20 }}>
        <TouchableOpacity
          onPress={navigateToCustomer}
          style={{
            backgroundColor: "#4285F4",
            padding: 16,
            borderRadius: 12,
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
            Start Turn-by-Turn Navigation
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
```

---

## Example 4: Handle Address String (No Coordinates)

```typescript
import { useNavigationLauncher, geocodeAddress } from "@/src/hooks/useNavigationLauncher";
import { Alert } from "react-native";

async function navigateToAddressString(address: string, orderId: string) {
  const { launchNavigation } = useNavigationLauncher();

  // Convert address to coordinates
  const coords = await geocodeAddress(address);

  if (!coords) {
    Alert.alert("Error", "Could not find location for this address");
    return;
  }

  await launchNavigation({
    ...coords,
    address,
    orderId,
  });
}

// Usage
<TouchableOpacity onPress={() =>
  navigateToAddressString("123 Main St, Lagos", order.id)
}>
  <Text>Navigate</Text>
</TouchableOpacity>
```

---

## Example 5: Integration with Your Backend

```typescript
// If your backend returns delivery info like this:
interface DeliveryResponse {
  orderId: string;
  deliveryAddress: string;
  deliveryLocation: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
}

function startDeliveryNavigation(delivery: DeliveryResponse) {
  const { launchNavigation } = useNavigationLauncher();

  launchNavigation({
    // Note: GeoJSON is [lng, lat] but we need [lat, lng]
    latitude: delivery.deliveryLocation.coordinates[1],
    longitude: delivery.deliveryLocation.coordinates[0],
    address: delivery.deliveryAddress,
    orderId: delivery.orderId,
  });
}
```

---

## 🎨 Styling Options

### Basic Button

```typescript
<TouchableOpacity
  onPress={handleStartNavigation}
  style={{
    backgroundColor: "#4285F4",
    padding: 16,
    borderRadius: 12,
  }}
>
  <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
    Start Navigation
  </Text>
</TouchableOpacity>
```

### Icon Button

```typescript
<TouchableOpacity
  onPress={handleStartNavigation}
  style={{
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#4285F4",
    padding: 16,
    borderRadius: 12,
  }}
>
  <Ionicons name="navigate" size={24} color="#fff" />
  <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
    Navigate
  </Text>
</TouchableOpacity>
```

### Compact Button (List Item)

```typescript
<TouchableOpacity
  onPress={handleStartNavigation}
  style={{
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#4285F4",
  }}
>
  <Ionicons name="navigate" size={20} color="#fff" />
</TouchableOpacity>
```

---

## ⚠️ Important Notes

### 1. **Check if coordinates exist**

```typescript
if (!order.deliveryLatitude || !order.deliveryLongitude) {
  Alert.alert("Error", "Delivery location not available");
  return;
}
```

### 2. **Handle permission denials gracefully**

The `launchNavigation` function automatically handles permissions.
It will show alerts if permissions are denied.

### 3. **Test on real device**

Navigation requires actual GPS - emulators won't work properly.

---

## 🔧 Customization

### Change button colors to match your brand

```typescript
const PRIMARY_COLOR = "#FF8C42"; // Your brand color

<TouchableOpacity
  style={{ backgroundColor: PRIMARY_COLOR }}
  onPress={handleStartNavigation}
>
  <Text>Navigate</Text>
</TouchableOpacity>
```

### Add loading state

```typescript
const [isLoading, setIsLoading] = useState(false);

const handleNavigate = async () => {
  setIsLoading(true);
  await launchNavigation({ ... });
  setIsLoading(false);
};

<TouchableOpacity disabled={isLoading}>
  {isLoading ? <ActivityIndicator /> : <Text>Navigate</Text>}
</TouchableOpacity>
```

---

## 📱 Where to Add Navigation Button

**Recommended Screens:**

- ✅ Order Details Screen
- ✅ Active Deliveries List
- ✅ Driver Dashboard
- ✅ Delivery Tracking Screen
- ✅ Route Planning Screen

**Typical User Flow:**

```
Driver Dashboard
    ↓
Tap Active Delivery
    ↓
Order Details Screen
    ↓
Tap "Start Navigation" ← ADD BUTTON HERE
    ↓
Full Navigation Screen (automatic)
```

---

## ✅ Quick Checklist

- [ ] Import `useNavigationLauncher` hook
- [ ] Add button to your screen
- [ ] Call `launchNavigation()` with coordinates
- [ ] Test on physical device
- [ ] Style button to match your app

---

**That's it! Your integration is complete. 🎉**

See `NAVIGATION_SETUP_GUIDE.md` for full documentation.
