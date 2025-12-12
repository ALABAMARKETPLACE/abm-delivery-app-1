/**
 * Reliable Operations Service
 * Ensures order acceptance and driver assignment operations complete
 * with automatic retry and offline support
 */

import { OrdersService } from "./orders.service";
import { DriversService } from "./drivers.service";
import { ExternalOrdersService } from "./external-orders.service";
import { offlineQueueService, QueuedOperation } from "./offline-queue.service";
import { networkStatusService } from "./network-status.service";
import { showToast } from "@/utils/toast";

export interface OperationResult {
  success: boolean;
  message: string;
  queuedOffline?: boolean;
  operationId?: string;
}

export class ReliableOperationsService {
  private static instance: ReliableOperationsService;

  private constructor() {}

  static getInstance(): ReliableOperationsService {
    if (!ReliableOperationsService.instance) {
      ReliableOperationsService.instance = new ReliableOperationsService();
    }
    return ReliableOperationsService.instance;
  }

  /**
   * Accept order with automatic retry and offline support
   */
  async acceptOrder(
    orderId: string,
    isExternal: boolean = false
  ): Promise<OperationResult> {
    try {
      console.log(
        `📦 Attempting to accept order: ${orderId} (External: ${isExternal})`
      );

      // Check network connectivity
      const isConnected = await this.checkAndWaitForConnection();

      if (!isConnected) {
        console.warn("⚠️ No internet connection, queueing operation");
        const operationId = await offlineQueueService.addOperation(
          "accept_order",
          { orderId, isExternal },
          5
        );

        return {
          success: false,
          message: "Operation queued. Will retry when connection is available.",
          queuedOffline: true,
          operationId,
        };
      }

      // Attempt with retry logic
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`🔄 Accept order attempt ${attempt}/3`);

          let response;
          if (isExternal) {
            response = await ExternalOrdersService.acceptExternalOrder(orderId);
          } else {
            response = await OrdersService.acceptOrder(orderId);
          }

          if (response.success) {
            console.log("✅ Order accepted successfully");
            return {
              success: true,
              message: "Order accepted successfully!",
            };
          } else {
            const errorMsg = new Error(
              response.message || "Failed to accept order"
            );
            if (attempt < 3) {
              // Wait before retrying
              await this.delay(1000 * attempt);
            } else {
              throw errorMsg;
            }
          }
        } catch (error) {
          console.warn(`⚠️ Attempt ${attempt} failed:`, error);

          if (attempt < 3) {
            // Check connection before retrying
            const stillConnected =
              await networkStatusService.testInternetConnectivity();
            if (!stillConnected) {
              throw new Error("Connection lost during operation");
            }

            // Wait before retrying with exponential backoff
            await this.delay(1000 * attempt);
          } else {
            throw error;
          }
        }
      }

      // All retries failed, queue the operation
      console.warn("⚠️ All retries failed, queueing operation");
      const operationId = await offlineQueueService.addOperation(
        "accept_order",
        { orderId, isExternal },
        5
      );

      return {
        success: false,
        message: "Order acceptance queued. Will retry automatically.",
        queuedOffline: true,
        operationId,
      };
    } catch (error: any) {
      console.error("❌ Error accepting order:", error);
      return {
        success: false,
        message: error.message || "Failed to accept order. Please try again.",
      };
    }
  }

  /**
   * Assign driver to order with automatic retry and offline support
   */
  async assignDriver(
    driverId: string,
    orderId: string
  ): Promise<OperationResult> {
    try {
      console.log(
        `👤 Attempting to assign driver ${driverId} to order ${orderId}`
      );

      // Check network connectivity
      const isConnected = await this.checkAndWaitForConnection();

      if (!isConnected) {
        console.warn("⚠️ No internet connection, queueing operation");
        const operationId = await offlineQueueService.addOperation(
          "assign_driver",
          { driverId, orderId },
          5
        );

        return {
          success: false,
          message:
            "Assignment queued. Will retry when connection is available.",
          queuedOffline: true,
          operationId,
        };
      }

      // Attempt with retry logic
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`🔄 Assign driver attempt ${attempt}/3`);

          const response = await DriversService.assignToOrder(
            driverId,
            orderId
          );

          if (response.success) {
            console.log("✅ Driver assigned successfully");
            return {
              success: true,
              message: "Driver assigned successfully!",
            };
          } else {
            const errorMsg = new Error(
              response.message || "Failed to assign driver"
            );
            if (attempt < 3) {
              await this.delay(1000 * attempt);
            } else {
              throw errorMsg;
            }
          }
        } catch (error) {
          console.warn(`⚠️ Attempt ${attempt} failed:`, error);

          if (attempt < 3) {
            // Check connection before retrying
            const stillConnected =
              await networkStatusService.testInternetConnectivity();
            if (!stillConnected) {
              throw new Error("Connection lost during operation");
            }

            // Wait before retrying with exponential backoff
            await this.delay(1000 * attempt);
          } else {
            throw error;
          }
        }
      }

      // All retries failed, queue the operation
      console.warn("⚠️ All retries failed, queueing operation");
      const operationId = await offlineQueueService.addOperation(
        "assign_driver",
        { driverId, orderId },
        5
      );

      return {
        success: false,
        message: "Driver assignment queued. Will retry automatically.",
        queuedOffline: true,
        operationId,
      };
    } catch (error: any) {
      console.error("❌ Error assigning driver:", error);
      return {
        success: false,
        message:
          error.message ||
          "Failed to assign driver. Please check your connection and try again.",
      };
    }
  }

  /**
   * Process all queued operations
   */
  async processQueuedOperations(): Promise<void> {
    const queueSize = offlineQueueService.getQueueSize();
    if (queueSize === 0) {
      console.log("📭 No queued operations to process");
      return;
    }

    console.log(`📦 Processing ${queueSize} queued operations`);

    await offlineQueueService.processQueue(
      async (operation: QueuedOperation) => {
        try {
          console.log(
            `⏳ Processing queued ${operation.type}: ${operation.data.orderId || operation.data.driverId}`
          );

          const isConnected =
            await networkStatusService.testInternetConnectivity();
          if (!isConnected) {
            console.warn("⚠️ No internet connection, will retry later");
            return false;
          }

          switch (operation.type) {
            case "accept_order": {
              const { orderId, isExternal } = operation.data;
              const result = isExternal
                ? await ExternalOrdersService.acceptExternalOrder(orderId)
                : await OrdersService.acceptOrder(orderId);

              if (result.success) {
                console.log(`✅ Queued order ${orderId} accepted`);
                showToast.success(`Order ${orderId} accepted successfully!`);
                return true;
              } else {
                console.warn(`⚠️ Failed to accept queued order ${orderId}`);
                return false;
              }
            }

            case "assign_driver": {
              const { driverId, orderId } = operation.data;
              const result = await DriversService.assignToOrder(
                driverId,
                orderId
              );

              if (result.success) {
                console.log(`✅ Queued driver assignment processed`);
                showToast.success(`Driver assigned to order ${orderId}!`);
                return true;
              } else {
                console.warn(
                  `⚠️ Failed to assign queued driver to order ${orderId}`
                );
                return false;
              }
            }

            default:
              console.warn(`⚠️ Unknown operation type: ${operation.type}`);
              return false;
          }
        } catch (error) {
          console.error(`❌ Error processing queued operation:`, error);
          return false;
        }
      }
    );
  }

  /**
   * Check connectivity and wait if needed
   */
  private async checkAndWaitForConnection(
    timeoutMs: number = 5000
  ): Promise<boolean> {
    const isConnected = networkStatusService.isConnected();

    if (isConnected) {
      // Verify internet is actually reachable
      const isReachable = await networkStatusService.testInternetConnectivity();
      return isReachable;
    }

    // Wait for connection with timeout
    console.log("⏳ Waiting for connection...");
    const restored = await networkStatusService.waitForConnection(timeoutMs);

    if (restored) {
      showToast.success("Connection restored");
    }

    return restored;
  }

  /**
   * Helper function to delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const reliableOperationsService =
  ReliableOperationsService.getInstance();
