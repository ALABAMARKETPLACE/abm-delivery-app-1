/**
 * Offline Queue Service
 * Handles queuing operations when network is unavailable
 * Automatically retries when connection is restored
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

export interface QueuedOperation {
  id: string;
  type:
    | "accept_order"
    | "assign_driver"
    | "reject_order"
    | "complete_delivery"
    | "accept_application"
    | "reject_application";
  data: any;
  timestamp: number;
  retries: number;
  maxRetries: number;
}

// Simple event emitter for React Native (no Node deps)
class SimpleEventEmitter {
  private listeners: Map<string, Function[]> = new Map();

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  emit(event: string, ...args: any[]): void {
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach((cb) => cb(...args));
  }

  off(event: string, callback: Function): void {
    const callbacks = this.listeners.get(event) || [];
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }
}

export class OfflineQueueService extends SimpleEventEmitter {
  private static instance: OfflineQueueService;
  private queue: QueuedOperation[] = [];
  private readonly STORAGE_KEY = "offline_queue";
  private readonly MAX_RETRIES = 5;
  private isProcessing = false;

  private constructor() {
    super();
    this.loadQueue();
  }

  static getInstance(): OfflineQueueService {
    if (!OfflineQueueService.instance) {
      OfflineQueueService.instance = new OfflineQueueService();
    }
    return OfflineQueueService.instance;
  }

  /**
   * Add operation to queue
   */
  async addOperation(
    type: QueuedOperation["type"],
    data: any,
    maxRetries: number = this.MAX_RETRIES
  ): Promise<string> {
    const id = `${type}_${Date.now()}_${Math.random()}`;
    const operation: QueuedOperation = {
      id,
      type,
      data,
      timestamp: Date.now(),
      retries: 0,
      maxRetries,
    };

    this.queue.push(operation);
    await this.saveQueue();

    console.log(`📦 Operation queued: ${type} (${id})`);
    this.emit("operation_added", operation);

    return id;
  }

  /**
   * Get all queued operations
   */
  getQueue(): QueuedOperation[] {
    return [...this.queue];
  }

  /**
   * Get queue size
   */
  getQueueSize(): number {
    return this.queue.length;
  }

  /**
   * Remove operation from queue
   */
  async removeOperation(operationId: string): Promise<void> {
    this.queue = this.queue.filter((op) => op.id !== operationId);
    await this.saveQueue();
    console.log(`✅ Operation removed from queue: ${operationId}`);
    this.emit("operation_removed", operationId);
  }

  /**
   * Update operation retry count
   */
  async updateRetryCount(operationId: string, retries: number): Promise<void> {
    const operation = this.queue.find((op) => op.id === operationId);
    if (operation) {
      operation.retries = retries;
      await this.saveQueue();
    }
  }

  /**
   * Process queue
   */
  async processQueue(
    handler: (operation: QueuedOperation) => Promise<boolean>
  ): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;
    console.log(`🔄 Processing queue with ${this.queue.length} operations`);

    const operationsToProcess = [...this.queue];

    for (const operation of operationsToProcess) {
      try {
        console.log(
          `⏳ Processing: ${operation.type} (Attempt ${operation.retries + 1}/${operation.maxRetries})`
        );

        const success = await handler(operation);

        if (success) {
          await this.removeOperation(operation.id);
          console.log(`✅ Successfully processed: ${operation.id}`);
          this.emit("operation_completed", operation);
        } else {
          operation.retries++;

          if (operation.retries >= operation.maxRetries) {
            console.error(
              `❌ Max retries reached for operation: ${operation.id}`
            );
            this.emit("operation_failed", operation);
            await this.removeOperation(operation.id);
          } else {
            await this.saveQueue();
            console.warn(
              `⚠️ Retrying operation ${operation.id} (${operation.retries}/${operation.maxRetries})`
            );
            this.emit("operation_retry", operation);
          }
        }
      } catch (error) {
        console.error(`❌ Error processing operation ${operation.id}:`, error);
        operation.retries++;

        if (operation.retries >= operation.maxRetries) {
          console.error(
            `❌ Max retries reached for operation: ${operation.id}`
          );
          this.emit("operation_failed", operation);
          await this.removeOperation(operation.id);
        } else {
          await this.saveQueue();
        }
      }
    }

    this.isProcessing = false;
    console.log(`✅ Queue processing complete`);
    this.emit("queue_processed");
  }

  /**
   * Clear queue
   */
  async clearQueue(): Promise<void> {
    this.queue = [];
    await this.saveQueue();
    console.log("🗑️ Queue cleared");
  }

  /**
   * Save queue to storage
   */
  private async saveQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error("❌ Error saving queue:", error);
    }
  }

  /**
   * Load queue from storage
   */
  private async loadQueue(): Promise<void> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (data) {
        this.queue = JSON.parse(data);
        console.log(`✅ Queue loaded with ${this.queue.length} operations`);
      }
    } catch (error) {
      console.error("❌ Error loading queue:", error);
      this.queue = [];
    }
  }
}

export const offlineQueueService = OfflineQueueService.getInstance();
