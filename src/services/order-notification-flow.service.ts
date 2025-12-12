/**
 * Order Notification Flow Service
 * Handles email notifications for the complete order lifecycle
 *
 * Notification Flow:
 * 1. Buyer places order → Delivery Company gets EMAIL
 * 2. Company accepts order → Buyer & Seller get EMAIL
 * 3. Driver delivers order → Buyer, Seller, & Company get EMAIL
 */

import { EmailService, EmailRequest } from "./email.service";

export interface OrderNotificationData {
  orderId: string;
  orderNumber: string;
  source: "internal" | "external";
  buyer?: {
    id: string;
    email: string;
    name: string;
  };
  seller?: {
    id: string;
    email: string;
    name: string;
    companyName: string;
  };
  deliveryCompany?: {
    id: string;
    email: string;
    name: string;
    companyName: string;
  };
  driver?: {
    id: string;
    email: string;
    name: string;
  };
  orderDetails?: {
    totalAmount: number;
    itemCount: number;
    pickupAddress: string;
    deliveryAddress: string;
    deliveryFee: number;
  };
  timestamp?: string;
}

export interface NotificationResult {
  success: boolean;
  emailsSent: number;
  failedEmails: string[];
  error?: string;
}

/**
 * Order Notification Flow Service
 * Manages all email notifications for order lifecycle
 */
export class OrderNotificationFlowService {
  /**
   * 1. Buyer places order → Delivery Company gets EMAIL
   *
   * Email to: Delivery Company
   * Subject: New Order from [Buyer Name] - Order #[OrderNumber]
   * Content: Order details, pickup/delivery addresses, amount
   */
  static async notifyDeliveryCompanyNewOrder(
    data: OrderNotificationData
  ): Promise<NotificationResult> {
    try {
      console.log(
        `📧 STEP 1: Notifying delivery company of new order #${data.orderNumber}`
      );

      if (!data.deliveryCompany?.email) {
        return {
          success: false,
          emailsSent: 0,
          failedEmails: ["delivery-company"],
          error: "Delivery company email not found",
        };
      }

      const emailRequest: EmailRequest = {
        to: data.deliveryCompany.email,
        subject: `New Order from ${data.buyer?.name || "Customer"} - Order #${data.orderNumber}`,
        templateId: "new-order-delivery-company",
        templateVariables: {
          companyName: data.deliveryCompany.companyName,
          buyerName: data.buyer?.name || "Customer",
          orderNumber: data.orderNumber,
          orderId: data.orderId,
          totalAmount: data.orderDetails?.totalAmount || 0,
          itemCount: data.orderDetails?.itemCount || 0,
          pickupAddress: data.orderDetails?.pickupAddress || "N/A",
          deliveryAddress: data.orderDetails?.deliveryAddress || "N/A",
          deliveryFee: data.orderDetails?.deliveryFee || 0,
          orderDate: data.timestamp || new Date().toISOString(),
          actionUrl: `${this.getAppUrl()}/orders/${data.orderId}`,
          source: data.source,
        },
      };

      const response = await this.sendEmailToCorrectServer(
        emailRequest,
        data.source
      );

      if (response.success) {
        console.log("✅ Delivery company notified successfully");
        return {
          success: true,
          emailsSent: 1,
          failedEmails: [],
        };
      } else {
        return {
          success: false,
          emailsSent: 0,
          failedEmails: ["delivery-company"],
          error: response.error,
        };
      }
    } catch (error) {
      console.error("❌ Error notifying delivery company:", error);
      return {
        success: false,
        emailsSent: 0,
        failedEmails: ["delivery-company"],
        error: String(error),
      };
    }
  }

  /**
   * 2. Company accepts order → Buyer & Seller get EMAIL
   *
   * Email to: Buyer, Seller
   * Subject: Your Order #[OrderNumber] has been accepted
   * Content: Order accepted, assigned driver, estimated delivery time
   */
  static async notifyBuyerAndSellerOrderAccepted(
    data: OrderNotificationData
  ): Promise<NotificationResult> {
    try {
      console.log(
        `📧 STEP 2: Notifying buyer and seller that order #${data.orderNumber} is accepted`
      );

      const emailsToSend: EmailRequest[] = [];
      const failedEmails: string[] = [];

      // Email to Buyer
      if (data.buyer?.email) {
        emailsToSend.push({
          to: data.buyer.email,
          subject: `Your Order #${data.orderNumber} Has Been Accepted`,
          templateId: "order-accepted-buyer",
          templateVariables: {
            buyerName: data.buyer.name,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            sellerName: data.seller?.name || "Seller",
            sellerCompanyName: data.seller?.companyName || "Seller",
            deliveryCompanyName:
              data.deliveryCompany?.companyName || "Delivery Co.",
            driverName: data.driver?.name || "Assigned Driver",
            driverPhone: data.driver?.id || "N/A",
            deliveryAddress: data.orderDetails?.deliveryAddress || "N/A",
            estimatedDeliveryTime: this.getEstimatedDeliveryTime(),
            trackingUrl: `${this.getAppUrl()}/tracking/${data.orderId}`,
            totalAmount: data.orderDetails?.totalAmount || 0,
          },
        });
      } else {
        failedEmails.push("buyer");
      }

      // Email to Seller
      if (data.seller?.email) {
        emailsToSend.push({
          to: data.seller.email,
          subject: `Order #${data.orderNumber} Accepted by Delivery Company`,
          templateId: "order-accepted-seller",
          templateVariables: {
            sellerName: data.seller.name,
            sellerCompanyName: data.seller.companyName,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            buyerName: data.buyer?.name || "Buyer",
            buyerEmail: data.buyer?.email || "N/A",
            deliveryCompanyName:
              data.deliveryCompany?.companyName || "Delivery Co.",
            driverName: data.driver?.name || "Assigned Driver",
            pickupAddress: data.orderDetails?.pickupAddress || "N/A",
            deliveryAddress: data.orderDetails?.deliveryAddress || "N/A",
            estimatedDeliveryTime: this.getEstimatedDeliveryTime(),
            totalAmount: data.orderDetails?.totalAmount || 0,
            deliveryFee: data.orderDetails?.deliveryFee || 0,
            statusPageUrl: `${this.getAppUrl()}/orders/${data.orderId}`,
          },
        });
      } else {
        failedEmails.push("seller");
      }

      // Send all emails in parallel
      const results = await Promise.allSettled(
        emailsToSend.map((email) =>
          this.sendEmailToCorrectServer(email, data.source)
        )
      );

      const successCount = results.filter(
        (r) => r.status === "fulfilled"
      ).length;

      if (successCount > 0) {
        console.log(
          `✅ Notified ${successCount} recipients (buyer and/or seller)`
        );
      }

      return {
        success: failedEmails.length === 0,
        emailsSent: successCount,
        failedEmails,
      };
    } catch (error) {
      console.error("❌ Error notifying buyer and seller:", error);
      return {
        success: false,
        emailsSent: 0,
        failedEmails: ["buyer", "seller"],
        error: String(error),
      };
    }
  }

  /**
   * 3. Driver delivers order → Buyer, Seller, & Delivery Company get EMAIL
   *
   * Email to: Buyer, Seller, Delivery Company
   * Subject: Your Order #[OrderNumber] has been delivered
   * Content: Delivery confirmation, delivery time, receipt
   */
  static async notifyDeliveryComplete(
    data: OrderNotificationData & {
      deliveredAt?: string;
      signature?: string;
      proof?: string;
    }
  ): Promise<NotificationResult> {
    try {
      console.log(
        `📧 STEP 3: Notifying all parties that order #${data.orderNumber} is delivered`
      );

      const emailsToSend: EmailRequest[] = [];
      const failedEmails: string[] = [];

      // Email to Buyer
      if (data.buyer?.email) {
        emailsToSend.push({
          to: data.buyer.email,
          subject: `Your Order #${data.orderNumber} Has Been Delivered ✓`,
          templateId: "order-delivered-buyer",
          templateVariables: {
            buyerName: data.buyer.name,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            sellerName: data.seller?.name || "Seller",
            driverName: data.driver?.name || "Driver",
            deliveredAt: data.deliveredAt || new Date().toISOString(),
            deliveryAddress: data.orderDetails?.deliveryAddress || "N/A",
            totalAmount: data.orderDetails?.totalAmount || 0,
            receiptUrl: `${this.getAppUrl()}/orders/${data.orderId}/receipt`,
            feedbackUrl: `${this.getAppUrl()}/orders/${data.orderId}/feedback`,
          },
        });
      } else {
        failedEmails.push("buyer");
      }

      // Email to Seller
      if (data.seller?.email) {
        emailsToSend.push({
          to: data.seller.email,
          subject: `Order #${data.orderNumber} Successfully Delivered`,
          templateId: "order-delivered-seller",
          templateVariables: {
            sellerName: data.seller.name,
            sellerCompanyName: data.seller.companyName,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            buyerName: data.buyer?.name || "Buyer",
            driverName: data.driver?.name || "Driver",
            deliveredAt: data.deliveredAt || new Date().toISOString(),
            totalAmount: data.orderDetails?.totalAmount || 0,
            netAmount:
              (data.orderDetails?.totalAmount || 0) -
              (data.orderDetails?.deliveryFee || 0),
            deliveryFee: data.orderDetails?.deliveryFee || 0,
            reportsUrl: `${this.getAppUrl()}/reports/orders/${data.orderId}`,
          },
        });
      } else {
        failedEmails.push("seller");
      }

      // Email to Delivery Company
      if (data.deliveryCompany?.email) {
        emailsToSend.push({
          to: data.deliveryCompany.email,
          subject: `Delivery Completed - Order #${data.orderNumber}`,
          templateId: "order-delivered-company",
          templateVariables: {
            companyName: data.deliveryCompany.companyName,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            driverName: data.driver?.name || "Driver",
            buyerName: data.buyer?.name || "Buyer",
            sellerName: data.seller?.name || "Seller",
            deliveredAt: data.deliveredAt || new Date().toISOString(),
            totalAmount: data.orderDetails?.totalAmount || 0,
            deliveryFee: data.orderDetails?.deliveryFee || 0,
            deliveryAddress: data.orderDetails?.deliveryAddress || "N/A",
            invoiceUrl: `${this.getAppUrl()}/reports/deliveries/${data.orderId}`,
          },
        });
      } else {
        failedEmails.push("delivery-company");
      }

      // Send all emails in parallel
      const results = await Promise.allSettled(
        emailsToSend.map((email) =>
          this.sendEmailToCorrectServer(email, data.source)
        )
      );

      const successCount = results.filter(
        (r) => r.status === "fulfilled"
      ).length;

      if (successCount > 0) {
        console.log(
          `✅ Delivery confirmation sent to ${successCount} recipients`
        );
      }

      return {
        success: failedEmails.length === 0,
        emailsSent: successCount,
        failedEmails,
      };
    } catch (error) {
      console.error("❌ Error notifying delivery complete:", error);
      return {
        success: false,
        emailsSent: 0,
        failedEmails: ["buyer", "seller", "delivery-company"],
        error: String(error),
      };
    }
  }

  /**
   * Send email with fallback retry logic
   * If primary fails, tries external; if external fails, tries primary
   */
  private static async sendEmailToCorrectServer(
    emailRequest: EmailRequest,
    source: "internal" | "external"
  ) {
    try {
      if (source === "external") {
        return await EmailService.sendToExternal(emailRequest);
      } else {
        return await EmailService.sendToPrimary(emailRequest);
      }
    } catch (err) {
      console.warn(
        `⚠️ Failed to send via ${source} server, attempting fallback...`
      );
      console.debug("Error details:", err);
      // Retry with opposite server
      try {
        const fallbackSource = source === "external" ? "primary" : "external";
        if (fallbackSource === "external") {
          return await EmailService.sendToExternal(emailRequest);
        } else {
          return await EmailService.sendToPrimary(emailRequest);
        }
      } catch (fallbackError) {
        console.error("❌ Both servers failed:", fallbackError);
        throw fallbackError;
      }
    }
  }

  /**
   * Handle order cancellation notification
   * Send emails to all parties notifying of cancellation
   */
  static async notifyOrderCancelled(
    data: OrderNotificationData & {
      cancelledBy: "buyer" | "seller" | "driver" | "company";
      reason?: string;
    }
  ): Promise<NotificationResult> {
    try {
      console.log(
        `📧 Order #${data.orderNumber} cancelled by ${data.cancelledBy}`
      );

      const emailsToSend: EmailRequest[] = [];
      const failedEmails: string[] = [];

      // Email to Buyer
      if (data.buyer?.email) {
        emailsToSend.push({
          to: data.buyer.email,
          subject: `Order #${data.orderNumber} Has Been Cancelled`,
          templateId: "order-cancelled-buyer",
          templateVariables: {
            buyerName: data.buyer.name,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            reason: data.reason || "Order cancelled",
            refundUrl: `${this.getAppUrl()}/refunds/${data.orderId}`,
          },
        });
      } else {
        failedEmails.push("buyer");
      }

      // Email to Seller
      if (data.seller?.email) {
        emailsToSend.push({
          to: data.seller.email,
          subject: `Order #${data.orderNumber} Has Been Cancelled`,
          templateId: "order-cancelled-seller",
          templateVariables: {
            sellerName: data.seller.name,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            cancelledBy: data.cancelledBy,
            reason: data.reason || "Order cancelled",
          },
        });
      } else {
        failedEmails.push("seller");
      }

      // Email to Delivery Company (if already accepted)
      if (data.deliveryCompany?.email) {
        emailsToSend.push({
          to: data.deliveryCompany.email,
          subject: `Order #${data.orderNumber} Cancellation Notice`,
          templateId: "order-cancelled-company",
          templateVariables: {
            companyName: data.deliveryCompany.companyName,
            orderNumber: data.orderNumber,
            orderId: data.orderId,
            cancelledBy: data.cancelledBy,
            driverName: data.driver?.name || "N/A",
          },
        });
      } else {
        failedEmails.push("delivery-company");
      }

      const results = await Promise.allSettled(
        emailsToSend.map((email) =>
          this.sendEmailToCorrectServer(email, data.source)
        )
      );

      const successCount = results.filter(
        (r) => r.status === "fulfilled"
      ).length;

      return {
        success: successCount > 0,
        emailsSent: successCount,
        failedEmails,
      };
    } catch (error) {
      console.error("❌ Error notifying order cancellation:", error);
      return {
        success: false,
        emailsSent: 0,
        failedEmails: ["buyer", "seller", "delivery-company"],
        error: String(error),
      };
    }
  }

  /**
   * Helper: Get app URL for email links
   */
  private static getAppUrl(): string {
    return process.env.EXPO_PUBLIC_APP_URL || "https://app.delivery.local";
  }

  /**
   * Helper: Get estimated delivery time
   */
  private static getEstimatedDeliveryTime(): string {
    const now = new Date();
    const delivery = new Date(now.getTime() + 2 * 60 * 60 * 1000); // +2 hours
    return delivery.toLocaleString();
  }

  /**
   * Bulk email retry for failed notifications
   * Queue and retry failed emails with exponential backoff
   */
  static async retryFailedEmails(
    failedRecipients: string[],
    data: OrderNotificationData,
    maxRetries: number = 3
  ): Promise<void> {
    try {
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        console.log(
          `⏳ Retry attempt ${attempt}/${maxRetries} for failed email(s)`
        );

        // Exponential backoff: 5s, 25s, 125s
        const delay = Math.pow(5, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));

        // Retry logic would go here
        // Could re-call the notification methods for specific recipients
      }
    } catch (error) {
      console.error("❌ Error in retry logic:", error);
    }
  }
}
