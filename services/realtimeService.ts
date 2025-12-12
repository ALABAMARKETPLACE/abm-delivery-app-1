import { io, Socket } from "socket.io-client";
import { API } from "@/src/config/api";

class RealtimeService {
  private socket: Socket | null = null;
  private listeners: Record<string, Function[]> = {};

  connect(token: string) {
    if (this.socket?.connected) return;

    this.socket = io(
      API.BASE_URL?.replace("/api", "") || "http://192.168.43.85:3002",
      {
        auth: { token },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
      }
    );

    this.socket.on("connect", () => {
      console.log("Socket connected");
      this.emit("connected");
    });

    this.socket.on("disconnect", () => {
      console.log("Socket disconnected");
      this.emit("disconnected");
    });

    this.socket.on("error", (error) => {
      console.error("Socket error:", error);
      this.emit("error", error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);

    if (this.socket) {
      this.socket.on(event, (data) => callback(data));
    }
  }

  off(event: string, callback?: Function) {
    if (callback && this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(
        (cb) => cb !== callback
      );
    } else {
      this.listeners[event] = [];
    }

    if (this.socket) {
      this.socket.off(event);
    }
  }

  emit(event: string, data?: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach((callback) => callback(data));
    }
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  // Order events
  onNewMarketplaceOrder(callback: Function) {
    this.on("order:marketplace:new", callback);
  }

  onOrderStatusChange(callback: Function) {
    this.on("order:status:updated", callback);
  }

  onOrderAssigned(callback: Function) {
    this.on("order:assigned", callback);
  }

  // Invitation events
  onDriverInvited(callback: Function) {
    this.on("invitation:received", callback);
  }

  onInvitationStatusChange(callback: Function) {
    this.on("invitation:status", callback);
  }

  // Tracking events
  onLocationUpdate(callback: Function) {
    this.on("tracking:location", callback);
  }

  onTrackingUpdated(callback: Function) {
    this.on("tracking:updated", callback);
  }

  // Driver status events
  onDriverStatusChange(callback: Function) {
    this.on("driver:status:changed", callback);
  }

  // Delivery events
  onDeliveryStarted(callback: Function) {
    this.on("delivery:started", callback);
  }

  onDeliveryCompleted(callback: Function) {
    this.on("delivery:completed", callback);
  }

  // Notification events
  onNotification(callback: Function) {
    this.on("notification:new", callback);
  }

  // Emit methods
  sendLocation(orderId: string, latitude: number, longitude: number) {
    this.emit("tracking:send-location", {
      orderId,
      latitude,
      longitude,
      timestamp: Date.now(),
    });
  }

  updateDriverStatus(status: string) {
    this.emit("driver:status", { status });
  }

  updateOrderStatus(orderId: string, status: string) {
    this.emit("order:update-status", { orderId, status });
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const realtimeService = new RealtimeService();
