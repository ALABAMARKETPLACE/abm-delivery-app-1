/**
 * Unified Email Service
 * Handles email sending to both primary and external servers
 * Manages email preferences, verification, and delivery status
 */

import { apiClient, ApiResponse } from "./api-client";
import { externalApiClient } from "./external-api-client";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables?: string[];
}

export interface EmailRequest {
  to: string | string[];
  subject: string;
  htmlContent?: string;
  textContent?: string;
  templateId?: string;
  templateVariables?: Record<string, any>;
  cc?: string[];
  bcc?: string[];
  attachments?: EmailAttachment[];
}

export interface EmailAttachment {
  filename: string;
  content: Buffer | string;
  contentType?: string;
}

export interface EmailResponse {
  id: string;
  messageId: string;
  to: string[];
  subject: string;
  status: "pending" | "sent" | "failed" | "bounced";
  sentAt?: string;
  error?: string;
}

export interface EmailPreference {
  emailAddress: string;
  verificationStatus: "pending" | "verified" | "invalid";
  verificationToken?: string;
  verifiedAt?: string;
  unsubscribeReason?: string;
  unsubscribedAt?: string;
}

export interface BulkEmailRequest {
  recipients: string[];
  subject: string;
  htmlContent?: string;
  textContent?: string;
  templateId?: string;
  templateVariables?: Record<string, any>[];
  server: "primary" | "external" | "both";
}

/**
 * Unified Email Service
 * Handles email operations across both servers
 */
export class EmailService {
  /**
   * Send email to primary server
   */
  static async sendToPrimary(
    request: EmailRequest
  ): Promise<ApiResponse<EmailResponse>> {
    try {
      console.log("📧 Sending email via primary server to:", request.to);
      return await apiClient.post("/emails/send", request);
    } catch (error) {
      console.error("❌ Error sending email via primary server:", error);
      throw error;
    }
  }

  /**
   * Send email to external server
   */
  static async sendToExternal(
    request: EmailRequest
  ): Promise<ApiResponse<EmailResponse>> {
    try {
      console.log("📧 Sending email via external server to:", request.to);
      return await externalApiClient.post("/emails/send", request);
    } catch (error) {
      console.error("❌ Error sending email via external server:", error);
      throw error;
    }
  }

  /**
   * Send email to both servers (for critical communications)
   */
  static async sendToBoth(request: EmailRequest): Promise<{
    primary: ApiResponse<EmailResponse> | null;
    external: ApiResponse<EmailResponse> | null;
  }> {
    try {
      console.log("📧 Sending email via both servers to:", request.to);

      const [primaryResult, externalResult] = await Promise.allSettled([
        this.sendToPrimary(request),
        this.sendToExternal(request),
      ]);

      return {
        primary:
          primaryResult.status === "fulfilled" ? primaryResult.value : null,
        external:
          externalResult.status === "fulfilled" ? externalResult.value : null,
      };
    } catch (error) {
      console.error("❌ Error sending email to both servers:", error);
      throw error;
    }
  }

  /**
   * Send bulk emails to primary server
   */
  static async sendBulkToPrimary(
    bulkRequest: Omit<BulkEmailRequest, "server">
  ): Promise<ApiResponse<{ sentCount: number; failedCount: number }>> {
    try {
      console.log(
        "📨 Sending bulk email via primary server to",
        bulkRequest.recipients.length,
        "recipients"
      );
      return await apiClient.post("/emails/send-bulk", bulkRequest);
    } catch (error) {
      console.error("❌ Error sending bulk email via primary server:", error);
      throw error;
    }
  }

  /**
   * Send bulk emails to external server
   */
  static async sendBulkToExternal(
    bulkRequest: Omit<BulkEmailRequest, "server">
  ): Promise<ApiResponse<{ sentCount: number; failedCount: number }>> {
    try {
      console.log(
        "📨 Sending bulk email via external server to",
        bulkRequest.recipients.length,
        "recipients"
      );
      return await externalApiClient.post("/emails/send-bulk", bulkRequest);
    } catch (error) {
      console.error("❌ Error sending bulk email via external server:", error);
      throw error;
    }
  }

  /**
   * Register email with primary server
   */
  static async registerEmailPrimary(email: string): Promise<ApiResponse<any>> {
    try {
      console.log("✉️ Registering email with primary server:", email);
      return await apiClient.post("/emails/register", { email });
    } catch (error) {
      console.error("❌ Error registering email with primary server:", error);
      throw error;
    }
  }

  /**
   * Register email with external server
   */
  static async registerEmailExternal(email: string): Promise<ApiResponse<any>> {
    try {
      console.log("✉️ Registering email with external server:", email);
      return await externalApiClient.post("/emails/register", { email });
    } catch (error) {
      console.error("❌ Error registering email with external server:", error);
      throw error;
    }
  }

  /**
   * Verify email with primary server
   */
  static async verifyEmailPrimary(
    token: string
  ): Promise<ApiResponse<EmailPreference>> {
    try {
      console.log("✅ Verifying email with primary server");
      return await apiClient.post("/emails/verify", { token });
    } catch (error) {
      console.error("❌ Error verifying email with primary server:", error);
      throw error;
    }
  }

  /**
   * Verify email with external server
   */
  static async verifyEmailExternal(
    token: string
  ): Promise<ApiResponse<EmailPreference>> {
    try {
      console.log("✅ Verifying email with external server");
      return await externalApiClient.post("/emails/verify", { token });
    } catch (error) {
      console.error("❌ Error verifying email with external server:", error);
      throw error;
    }
  }

  /**
   * Get email templates from primary server
   */
  static async getTemplatesPrimary(): Promise<ApiResponse<EmailTemplate[]>> {
    try {
      return await apiClient.get("/emails/templates");
    } catch (error) {
      console.error("❌ Error getting email templates from primary server");
      throw error;
    }
  }

  /**
   * Get email templates from external server
   */
  static async getTemplatesExternal(): Promise<ApiResponse<EmailTemplate[]>> {
    try {
      return await externalApiClient.get("/emails/templates");
    } catch (error) {
      console.error("❌ Error getting email templates from external server");
      throw error;
    }
  }

  /**
   * Get email preferences from primary server
   */
  static async getPreferencesPrimary(): Promise<
    ApiResponse<EmailPreference[]>
  > {
    try {
      return await apiClient.get("/emails/preferences");
    } catch (error) {
      console.error("❌ Error getting email preferences from primary server");
      throw error;
    }
  }

  /**
   * Get email preferences from external server
   */
  static async getPreferencesExternal(): Promise<
    ApiResponse<EmailPreference[]>
  > {
    try {
      return await externalApiClient.get("/emails/preferences");
    } catch (error) {
      console.error("❌ Error getting email preferences from external server");
      throw error;
    }
  }

  /**
   * Update email preferences on primary server
   */
  static async updatePreferencesPrimary(
    preferences: Partial<EmailPreference>
  ): Promise<ApiResponse<EmailPreference>> {
    try {
      console.log("🔧 Updating email preferences on primary server");
      return await apiClient.put("/emails/preferences", preferences);
    } catch (error) {
      console.error(
        "❌ Error updating email preferences on primary server:",
        error
      );
      throw error;
    }
  }

  /**
   * Update email preferences on external server
   */
  static async updatePreferencesExternal(
    preferences: Partial<EmailPreference>
  ): Promise<ApiResponse<EmailPreference>> {
    try {
      console.log("🔧 Updating email preferences on external server");
      return await externalApiClient.put("/emails/preferences", preferences);
    } catch (error) {
      console.error(
        "❌ Error updating email preferences on external server:",
        error
      );
      throw error;
    }
  }

  /**
   * Unsubscribe from emails on primary server
   */
  static async unsubscribePrimary(email: string): Promise<ApiResponse<any>> {
    try {
      console.log("📬 Unsubscribing from primary server emails:", email);
      return await apiClient.post("/emails/unsubscribe", { email });
    } catch (error) {
      console.error("❌ Error unsubscribing from primary server:", error);
      throw error;
    }
  }

  /**
   * Unsubscribe from emails on external server
   */
  static async unsubscribeExternal(email: string): Promise<ApiResponse<any>> {
    try {
      console.log("📬 Unsubscribing from external server emails:", email);
      return await externalApiClient.post("/emails/unsubscribe", { email });
    } catch (error) {
      console.error("❌ Error unsubscribing from external server:", error);
      throw error;
    }
  }

  /**
   * Get email delivery status from primary server
   */
  static async getStatusPrimary(
    messageId: string
  ): Promise<ApiResponse<EmailResponse>> {
    try {
      return await apiClient.get(`/emails/status/${messageId}`);
    } catch (error) {
      console.error(
        "❌ Error getting email status from primary server:",
        error
      );
      throw error;
    }
  }

  /**
   * Get email delivery status from external server
   */
  static async getStatusExternal(
    messageId: string
  ): Promise<ApiResponse<EmailResponse>> {
    try {
      return await externalApiClient.get(`/emails/status/${messageId}`);
    } catch (error) {
      console.error(
        "❌ Error getting email status from external server:",
        error
      );
      throw error;
    }
  }

  /**
   * Send transactional email (login, password reset, etc.)
   * Automatically sends to correct server based on user context
   */
  static async sendTransactional(
    email: string,
    type: "login_alert" | "password_reset" | "email_verification" | "custom",
    data: Record<string, any>,
    server: "primary" | "external" = "primary"
  ): Promise<ApiResponse<EmailResponse>> {
    try {
      console.log(
        `📧 Sending transactional email (${type}) to ${email} via ${server} server`
      );

      const request: EmailRequest = {
        to: email,
        subject: `${type === "login_alert" ? "Login Alert" : type === "password_reset" ? "Password Reset" : "Email Verification"}`,
        templateId: type,
        templateVariables: data,
      };

      if (server === "external") {
        return await this.sendToExternal(request);
      } else {
        return await this.sendToPrimary(request);
      }
    } catch (error) {
      console.error("❌ Error sending transactional email:", error);
      throw error;
    }
  }

  /**
   * Store email sending preference in local storage
   */
  static async setEmailPreference(key: string, value: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(`emailPref_${key}`, JSON.stringify(value));
    } catch (error) {
      console.error("❌ Error storing email preference:", error);
    }
  }

  /**
   * Get email sending preference from local storage
   */
  static async getEmailPreference(key: string): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(`emailPref_${key}`);
      return value ? JSON.parse(value) : true; // Default to enabled
    } catch (error) {
      console.error("❌ Error retrieving email preference:", error);
      return true;
    }
  }

  /**
   * Test email configuration on both servers
   */
  static async testEmailConfiguration(): Promise<{
    primary: boolean;
    external: boolean;
  }> {
    try {
      console.log("🧪 Testing email configuration on both servers");

      const [primaryResult, externalResult] = await Promise.allSettled([
        apiClient.post("/emails/test", {}),
        externalApiClient.post("/emails/test", {}),
      ]);

      return {
        primary: primaryResult.status === "fulfilled",
        external: externalResult.status === "fulfilled",
      };
    } catch (error) {
      console.error("❌ Error testing email configuration:", error);
      return { primary: false, external: false };
    }
  }
}

export default EmailService;
