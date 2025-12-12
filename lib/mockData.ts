// Mock data for preview/demo purposes

export const mockCompanyData = {
  id: "company-1",
  name: "Swift Logistics Inc.",
  email: "contact@swiftlogistics.com",
  phone: "+1-555-0123",
  registrationNumber: "REG-2023-001",
  address: "123 Business Ave, City, State 12345",
  logo: "https://via.placeholder.com/150",
  stats: {
    totalOrders: 234,
    activeDrivers: 12,
    pendingOrders: 5,
    deliveredToday: 18,
  },
};

export const mockDriverData = {
  id: "driver-1",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+1-555-0456",
  status: "available" as const,
  rating: 4.8,
  totalDeliveries: 142,
  completionRate: 98.5,
  avatar: "https://via.placeholder.com/100",
  stats: {
    totalDeliveries: 142,
    completedDeliveries: 140,
    pendingDeliveries: 2,
    averageRating: 4.8,
    busyHours: 8,
    availableHours: 4,
  },
};

export const mockOrders = [
  {
    id: "ORD-001",
    sender: "Restaurant A",
    receiver: "John Smith",
    status: "pending" as const,
    distance: "2.5 km",
    estimatedTime: "15 min",
    price: "$12.50",
    senderAddress: "123 Main St, Downtown",
    receiverAddress: "456 Oak Ave, Midtown",
    items: [
      { name: "Burger Meal", quantity: 2 },
      { name: "Fries", quantity: 1 },
      { name: "Drink", quantity: 3 },
    ],
    createdAt: new Date(Date.now() - 5 * 60000),
  },
  {
    id: "ORD-002",
    sender: "Grocery Store B",
    receiver: "Sarah Johnson",
    status: "assigned" as const,
    distance: "3.2 km",
    estimatedTime: "22 min",
    price: "$18.75",
    senderAddress: "789 Shopping Blvd",
    receiverAddress: "321 Elm St, Uptown",
    items: [
      { name: "Fresh Vegetables", quantity: 1 },
      { name: "Milk", quantity: 1 },
      { name: "Bread", quantity: 2 },
    ],
    createdAt: new Date(Date.now() - 15 * 60000),
  },
  {
    id: "ORD-003",
    sender: "Pharmacy C",
    receiver: "Michael Chen",
    status: "in_transit" as const,
    distance: "1.8 km",
    estimatedTime: "12 min",
    price: "$8.00",
    senderAddress: "555 Medical Center",
    receiverAddress: "789 Residential Ave",
    items: [{ name: "Prescription Package", quantity: 1 }],
    createdAt: new Date(Date.now() - 30 * 60000),
  },
  {
    id: "ORD-004",
    sender: "Book Store D",
    receiver: "Emma Wilson",
    status: "delivered" as const,
    distance: "4.1 km",
    estimatedTime: "28 min",
    price: "$15.00",
    senderAddress: "999 Literature Lane",
    receiverAddress: "222 Library Rd",
    items: [{ name: "Book Collection", quantity: 4 }],
    createdAt: new Date(Date.now() - 120 * 60000),
  },
];

export const mockDrivers = [
  {
    id: "driver-1",
    firstName: "John",
    lastName: "Doe",
    status: "available" as const,
    rating: 4.8,
    totalDeliveries: 142,
    phone: "+1-555-0456",
    avatar: "https://via.placeholder.com/100",
  },
  {
    id: "driver-2",
    firstName: "Maria",
    lastName: "Garcia",
    status: "busy" as const,
    rating: 4.9,
    totalDeliveries: 187,
    phone: "+1-555-0789",
    avatar: "https://via.placeholder.com/100",
  },
  {
    id: "driver-3",
    firstName: "Ahmed",
    lastName: "Hassan",
    status: "offline" as const,
    rating: 4.6,
    totalDeliveries: 95,
    phone: "+1-555-0321",
    avatar: "https://via.placeholder.com/100",
  },
  {
    id: "driver-4",
    firstName: "Lisa",
    lastName: "Chen",
    status: "available" as const,
    rating: 4.7,
    totalDeliveries: 156,
    phone: "+1-555-0654",
    avatar: "https://via.placeholder.com/100",
  },
];

export const mockInvitations = [
  {
    id: "inv-1",
    companyId: "company-1",
    companyName: "Swift Logistics Inc.",
    message: "We are looking for reliable drivers to join our team!",
    status: "pending" as const,
    sentAt: new Date(Date.now() - 3600000),
  },
  {
    id: "inv-2",
    companyId: "company-2",
    companyName: "Express Delivery Co.",
    message: "Join our growing network of professional drivers.",
    status: "pending" as const,
    sentAt: new Date(Date.now() - 7200000),
  },
  {
    id: "inv-3",
    companyId: "company-3",
    companyName: "QuickShip Logistics",
    message: "Flexible hours and competitive rates available.",
    status: "pending" as const,
    sentAt: new Date(Date.now() - 86400000),
  },
];

export const mockNotifications = [
  {
    id: "notif-1",
    type: "order" as const,
    title: "New Order Available",
    message: "A new order from Restaurant A is available for delivery",
    timestamp: new Date(Date.now() - 300000),
    isRead: false,
  },
  {
    id: "notif-2",
    type: "status" as const,
    title: "Delivery Completed",
    message: "Order ORD-004 has been successfully delivered",
    timestamp: new Date(Date.now() - 600000),
    isRead: false,
  },
  {
    id: "notif-3",
    type: "invitation" as const,
    title: "New Company Invitation",
    message: "Swift Logistics Inc. has invited you to join their team",
    timestamp: new Date(Date.now() - 900000),
    isRead: true,
  },
];

export const mockTrackingData = {
  orderId: "ORD-001",
  driverLocation: {
    latitude: 40.7128,
    longitude: -74.006,
  },
  pickupLocation: {
    latitude: 40.7131,
    longitude: -74.0055,
    name: "Restaurant A",
    address: "123 Main St, Downtown",
  },
  deliveryLocation: {
    latitude: 40.7489,
    longitude: -73.968,
    name: "John Smith",
    address: "456 Oak Ave, Midtown",
  },
  routePolyline: [
    { latitude: 40.7128, longitude: -74.006 },
    { latitude: 40.7131, longitude: -74.0055 },
    { latitude: 40.7489, longitude: -73.968 },
  ],
  currentStatus: "en_route" as const,
  statusHistory: [
    { status: "created" as const, timestamp: new Date(Date.now() - 3600000) },
    {
      status: "marketplace" as const,
      timestamp: new Date(Date.now() - 3400000),
    },
    {
      status: "accepted" as const,
      timestamp: new Date(Date.now() - 3200000),
    },
    { status: "assigned" as const, timestamp: new Date(Date.now() - 3000000) },
    { status: "en_route" as const, timestamp: new Date(Date.now() - 1200000) },
  ],
};
