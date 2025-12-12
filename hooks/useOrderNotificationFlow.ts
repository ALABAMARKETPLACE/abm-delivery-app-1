/**
 * useOrderNotificationFlow Hook
 * Integrates email notifications into the order lifecycle
 * Automatically sends notifications at each step:
 * 1. New order → Company email
 * 2. Order accepted → Buyer & Seller emails
 * 3. Order delivered → All parties emails
 */

import { useState, useCallback } from "react";
import {
  OrderNotificationFlowService,
  OrderNotificationData,
  NotificationResult,
} from "@/src/services/order-notification-flow.service";
import { ExternalNotificationService } from "@/src/services/external-notifications.service";
import { NotificationService } from "@/src/services/notifications.service";
import { showToast } from "@/utils/toast";

export interface UseOrderNotificationFlowState {
  loading: boolean;
  error: string | null;
  lastResult: NotificationResult | null;
}

export interface UseOrderNotificationFlowReturn extends UseOrderNotificationFlowState {
  notifyNewOrder: (data: OrderNotificationData) => Promise<NotificationResult>;
  notifyOrderAccepted: (
    data: OrderNotificationData
  ) => Promise<NotificationResult>;
  notifyOrderDelivered: (
    data: OrderNotificationData & {
      deliveredAt?: string;
      signature?: string;
      proof?: string;
    }
  ) => Promise<NotificationResult>;
  notifyOrderCancelled: (
    data: OrderNotificationData & {
      cancelledBy: "buyer" | "seller" | "driver" | "company";
      reason?: string;
    }
  ) => Promise<NotificationResult>;
  sendPushNotification: (
    userId: string,
    title: string,
    message: string,
    data?: Record<string, any>
  ) => Promise<void>;
  clearError: () => void;
}

export function useOrderNotificationFlow(): UseOrderNotificationFlowReturn {
  const [state, setState] = useState<UseOrderNotificationFlowState>({
    loading: false,
    error: null,
    lastResult: null,
  });

  const notifyNewOrder = useCallback(
    async (data: OrderNotificationData): Promise<NotificationResult> => {
      setState({ loading: true, error: null, lastResult: null });

      try {
        console.log(
          `📧 [STEP 1] Sending email notification: New order #${data.orderNumber}`
        );

        const result =
          await OrderNotificationFlowService.notifyDeliveryCompanyNewOrder(
            data
          );

        setState({
          loading: false,
          error: result.success
            ? null
            : result.error || "Failed to send notification",
          lastResult: result,
        });

        if (result.success) {
          showToast.success(
            `Email sent to ${data.deliveryCompany?.companyName || "delivery company"}`
          );
        } else {
          showToast.error(result.error || "Failed to notify delivery company");
        }

        return result;
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : "Unknown error";
        setState({
          loading: false,
          error: errorMsg,
          lastResult: {
            success: false,
            emailsSent: 0,
            failedEmails: ["delivery-company"],
            error: errorMsg,
          },
        });

        showToast.error(errorMsg);
        throw error;
      }
    },
    []
  );

  const sendPushNotification = useCallback(
    async (
      userId: string,
      title: string,
      message: string,
      pushData?: Record<string, any>
    ): Promise<void> => {
      try {
        console.log(`📲 Sending push notification to ${userId}: ${title}`);

        try {
          // Try external server first
          const externalService = ExternalNotificationService as any;
          if (externalService.sendTestNotification) {
            await externalService.sendTestNotification({
              userId,
              title,
              message,
              data: pushData,
              type: pushData?.type || "system",
            });
            return;
          }
        } catch (externalErr) {
          console.warn(
            "⚠️ Failed to send via external server, trying primary..."
          );
          console.debug("External error:", externalErr);
          // Fall back to primary server
          try {
            const primaryService = NotificationService as any;
            if (primaryService.sendTestNotification) {
              await primaryService.sendTestNotification({
                userId,
                title,
                message,
                data: pushData,
                type: pushData?.type || "system",
              });
            }
          } catch (primaryError) {
            console.error(
              "❌ Failed to send push notification on both servers"
            );
            throw primaryError;
          }
        }
      } catch (error) {
        console.error("❌ Error sending push notification:", error);
      }
    },
    []
  );

  const notifyOrderAccepted = useCallback(
    async (data: OrderNotificationData): Promise<NotificationResult> => {
      setState({ loading: true, error: null, lastResult: null });

      try {
        console.log(
          `📧 [STEP 2] Sending email notification: Order #${data.orderNumber} accepted`
        );

        const result =
          await OrderNotificationFlowService.notifyBuyerAndSellerOrderAccepted(
            data
          );

        setState({
          loading: false,
          error: result.success
            ? null
            : result.error || "Failed to send notification",
          lastResult: result,
        });

        if (result.success) {
          showToast.success("Buyer and seller have been notified");

          if (data.buyer?.id) {
            await sendPushNotification(
              data.buyer.id,
              "Order Accepted",
              `Your order #${data.orderNumber} has been accepted and is being prepared`,
              {
                orderId: data.orderId,
                orderNumber: data.orderNumber,
                type: "order-accepted",
              }
            );
          }

          if (data.seller?.id) {
            await sendPushNotification(
              data.seller.id,
              "Order Accepted",
              `Order #${data.orderNumber} has been accepted by the delivery company`,
              {
                orderId: data.orderId,
                orderNumber: data.orderNumber,
                type: "order-accepted",
              }
            );
          }
        } else {
          showToast.error(result.error || "Failed to notify buyer and seller");
        }

        return result;
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : "Unknown error";
        setState({
          loading: false,
          error: errorMsg,
          lastResult: {
            success: false,
            emailsSent: 0,
            failedEmails: ["buyer", "seller"],
            error: errorMsg,
          },
        });

        showToast.error(errorMsg);
        throw error;
      }
    },
    [sendPushNotification]
  );

  const notifyOrderDelivered = useCallback(
    async (
      data: OrderNotificationData & {
        deliveredAt?: string;
        signature?: string;
        proof?: string;
      }
    ): Promise<NotificationResult> => {
      setState({ loading: true, error: null, lastResult: null });

      try {
        console.log(
          `📧 [STEP 3] Sending email notification: Order #${data.orderNumber} delivered`
        );

        const result =
          await OrderNotificationFlowService.notifyDeliveryComplete(data);

        setState({
          loading: false,
          error: result.success
            ? null
            : result.error || "Failed to send notification",
          lastResult: result,
        });

        if (result.success) {
          showToast.success(
            "All parties have been notified of delivery completion"
          );

          if (data.buyer?.id) {
            await sendPushNotification(
              data.buyer.id,
              "Order Delivered ✓",
              `Your order #${data.orderNumber} has been delivered successfully`,
              {
                orderId: data.orderId,
                orderNumber: data.orderNumber,
                type: "order-delivered",
              }
            );
          }

          if (data.seller?.id) {
            await sendPushNotification(
              data.seller.id,
              "Order Delivered ✓",
              `Order #${data.orderNumber} has been successfully delivered`,
              {
                orderId: data.orderId,
                orderNumber: data.orderNumber,
                type: "order-delivered",
              }
            );
          }

          if (data.deliveryCompany?.id) {
            await sendPushNotification(
              data.deliveryCompany.id,
              "Delivery Completed",
              `Order #${data.orderNumber} delivery completed`,
              {
                orderId: data.orderId,
                orderNumber: data.orderNumber,
                type: "order-delivered",
              }
            );
          }
        } else {
          showToast.error(result.error || "Failed to notify all parties");
        }

        return result;
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : "Unknown error";
        setState({
          loading: false,
          error: errorMsg,
          lastResult: {
            success: false,
            emailsSent: 0,
            failedEmails: ["buyer", "seller", "delivery-company"],
            error: errorMsg,
          },
        });

        showToast.error(errorMsg);
        throw error;
      }
    },
    [sendPushNotification]
  );

  const notifyOrderCancelled = useCallback(
    async (
      data: OrderNotificationData & {
        cancelledBy: "buyer" | "seller" | "driver" | "company";
        reason?: string;
      }
    ): Promise<NotificationResult> => {
      setState({ loading: true, error: null, lastResult: null });

      try {
        console.log(
          `📧 Sending email notification: Order #${data.orderNumber} cancelled by ${data.cancelledBy}`
        );

        const result =
          await OrderNotificationFlowService.notifyOrderCancelled(data);

        setState({
          loading: false,
          error: result.success
            ? null
            : result.error || "Failed to send notification",
          lastResult: result,
        });

        if (result.success) {
          showToast.success("All parties have been notified of cancellation");
        } else {
          showToast.error(
            result.error || "Failed to notify parties of cancellation"
          );
        }

        return result;
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : "Unknown error";
        setState({
          loading: false,
          error: errorMsg,
          lastResult: {
            success: false,
            emailsSent: 0,
            failedEmails: ["buyer", "seller", "delivery-company"],
            error: errorMsg,
          },
        });

        showToast.error(errorMsg);
        throw error;
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    loading: state.loading,
    error: state.error,
    lastResult: state.lastResult,
    notifyNewOrder,
    notifyOrderAccepted,
    notifyOrderDelivered,
    notifyOrderCancelled,
    sendPushNotification,
    clearError,
  };
}
