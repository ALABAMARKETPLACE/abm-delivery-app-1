import { apiClient, ApiResponse } from "./api-client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface GoogleLoginRequest {
  idToken: string;
  email: string;
  name: string;
  photo?: string;
}

export interface CompanyRegisterRequest {
  email: string;
  password: string;
  companyName: string;
  registrationNumber: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: "driver" | "delivery_company" | "seller" | "buyer";
    phone?: string;
    avatar?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    state?: string | null;
    postalCode?: string | null;
    emailVerified?: boolean;
    isActive?: boolean;
    createdAt: string;
    updatedAt: string;
  };
  tokens?: {
    accessToken: string;
    refreshToken: string;
  };
  accessToken?: string;
  refreshToken?: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  static async login(
    credentials: LoginRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/login", credentials);
  }

  static async loginWithGoogle(
    data: GoogleLoginRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/google", data);
  }

  static async register(
    data: RegisterRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/register", data);
  }

  static async registerDeliveryCompany(
    data: CompanyRegisterRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/register-company", data);
  }

  static async refreshToken(
    refreshToken: string
  ): Promise<ApiResponse<RefreshTokenResponse>> {
    return apiClient.post<RefreshTokenResponse>("/auth/refresh", {
      refreshToken,
    });
  }

  static async logout(): Promise<ApiResponse> {
    return apiClient.post("/auth/logout");
  }

  static async forgotPassword(email: string): Promise<ApiResponse> {
    return apiClient.post("/auth/forgot-password", { email });
  }

  static async resetPassword(
    token: string,
    newPassword: string
  ): Promise<ApiResponse> {
    return apiClient.post("/auth/reset-password", { token, newPassword });
  }

  static async verifyEmail(token: string): Promise<ApiResponse> {
    return apiClient.post("/auth/verify-email", { token });
  }

  static async getCurrentUser(): Promise<ApiResponse<AuthResponse["user"]>> {
    return apiClient.get("/auth/me");
  }

  static async updateProfile(data: any): Promise<ApiResponse<any>> {
    return apiClient.post("/auth/update-profile", data);
  }

  static async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<ApiResponse> {
    return apiClient.post("/auth/change-password", {
      currentPassword,
      newPassword,
    });
  }

  static async socialLogin(
    provider: string,
    token: string
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/social-login", {
      provider,
      token,
    });
  }
}

export default AuthService;
