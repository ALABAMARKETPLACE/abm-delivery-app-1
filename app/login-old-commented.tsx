import { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Animated,
  Easing,
  useColorScheme,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/hooks/useAuth";
import { loginSchema, LoginCredentials } from "@/lib/schemas";
import { useRouter } from "expo-router";
import { AuthService } from "@/src/services/auth.service";
import AlabaLogo from "@/components/AlabaLogo";

const { width } = Dimensions.get("window");

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const { login, loading } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Theme colors
  const theme = {
    // Add a visible orange accent to all backgrounds
    bgGradient: isDark
      ? (["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"] as readonly [
          string,
          string,
          string,
          string,
        ])
      : (["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"] as readonly [
          string,
          string,
          string,
          string,
          string,
        ]),
    primary: isDark ? "#FFB380" : "#FF8C42",
    primaryDark: isDark ? "#FFC299" : "#FF6B35",
    cardBg: isDark ? "#1e293b" : "#fff8f0",
    text: isDark ? "#e5e7eb" : "#1f2937",
    subtext: isDark ? "#94a3b8" : "#6b7280",
    inputBg: isDark ? "#0f1729" : "#f8f9ff",
    inputBorder: isDark ? "#374151" : "#e0e4f5",
    iconColor: isDark ? "#9ca3af" : "#6b7280",
    accent: "#FF8C42",
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Entrance animations
  useEffect(() => {
    // Load saved credentials if remember me was checked
    const loadSavedCredentials = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem("rememberedEmail");
        const savedRememberMe = await AsyncStorage.getItem("rememberMe");

        if (savedRememberMe === "true" && savedEmail) {
          setRememberMe(true);
          // Pre-fill email field
          control._formValues.email = savedEmail;
        }
      } catch (error) {
        console.error("Error loading saved credentials:", error);
      }
    };

    loadSavedCredentials();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Button pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 1500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ])
    ).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = useCallback(
    async (data: LoginCredentials) => {
      try {
        // Handle remember me
        if (rememberMe) {
          await AsyncStorage.setItem("rememberedEmail", data.email);
          await AsyncStorage.setItem("rememberMe", "true");
        } else {
          await AsyncStorage.removeItem("rememberedEmail");
          await AsyncStorage.removeItem("rememberMe");
        }
      } catch (error) {
        console.error("Error saving remember me preference:", error);
      }

      const result = await login(data);
      if (result.success) {
        setTimeout(() => {
          router.replace("/(drawer)");
        }, 500);
      } else {
        Alert.alert("Login Failed", result.error || "Invalid credentials");
      }
    },
    [login, router, rememberMe]
  );

  const handleForgotPassword = useCallback(() => {
    // Use a more compatible approach for React Native
    const emailInput = control._formValues.email || "";

    Alert.alert(
      "Reset Password",
      "Enter your email address to receive password reset instructions.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          onPress: () => {
            // Show input dialog (iOS) or use the pre-filled email
            if (Platform.OS === "ios") {
              Alert.prompt(
                "Enter Email",
                "We'll send you a password reset link",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Send Link",
                    onPress: async (email?: string) => {
                      await sendPasswordResetEmail(email || emailInput);
                    },
                  },
                ],
                "plain-text",
                emailInput
              );
            } else {
              // For Android, use the email from the form
              sendPasswordResetEmail(emailInput);
            }
          },
        },
      ]
    );
  }, [control._formValues.email]);

  const sendPasswordResetEmail = async (email: string) => {
    if (!email || !email.includes("@")) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    try {
      const response = await AuthService.forgotPassword(email);

      if (response.success) {
        Alert.alert(
          "Success",
          "Password reset link has been sent to your email. Please check your inbox."
        );
      } else {
        Alert.alert(
          "Error",
          response.message || "Failed to send reset link. Please try again."
        );
      }
    } catch {
      Alert.alert(
        "Error",
        "Unable to process your request. Please check your connection and try again."
      );
    }
  };

  const handleSocialLogin = useCallback(
    async (provider: "google" | "facebook") => {
      setSocialLoading(provider);
      try {
        // Note: For production, you would integrate:
        // - Google: @react-native-google-signin/google-signin
        // - Facebook: react-native-fbsdk-next

        // Simulated OAuth flow - replace with actual OAuth library
        const oauthToken = await simulateOAuthFlow(provider);

        if (oauthToken) {
          // Call backend with OAuth token
          const response = await fetch(
            `${process.env.EXPO_PUBLIC_API_URL || "http://localhost:3002"}/api/v1/auth/social-login`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                provider,
                token: oauthToken,
              }),
            }
          );

          const result = await response.json();

          if (result.success && result.data) {
            // Store tokens and navigate
            const { user, tokens } = result.data;
            await AsyncStorage.setItem("user", JSON.stringify(user));
            await AsyncStorage.setItem("accessToken", tokens.accessToken);
            await AsyncStorage.setItem("refreshToken", tokens.refreshToken);

            Alert.alert("Success", "Signed in successfully!");
            setTimeout(() => {
              router.replace("/(drawer)");
            }, 500);
          } else {
            throw new Error(result.message || "Authentication failed");
          }
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to sign in";
        Alert.alert(
          "Authentication Error",
          `${provider.charAt(0).toUpperCase() + provider.slice(1)} sign-in is not configured yet. ${errorMessage}`
        );
      } finally {
        setSocialLoading(null);
      }
    },
    [router]
  );

  // Simulate OAuth flow - replace with actual OAuth library integration
  const simulateOAuthFlow = async (
    provider: string
  ): Promise<string | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // In production, this would return the actual OAuth token from Google/Facebook
        // For now, return null to show the configuration message
        resolve(null);
      }, 1500);
    });
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme.bgGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Animated Logo */}
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              <View
                style={[
                  styles.logoCircle,
                  {
                    backgroundColor: theme.cardBg,
                    shadowColor: theme.primary,
                  },
                ]}
              >
                <AlabaLogo size={56} />
              </View>
            </Animated.View>

            {/* Animated Card */}
            <Animated.View
              style={[
                styles.card,
                {
                  backgroundColor: theme.cardBg,
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={[styles.title, { color: theme.text }]}>
                Welcome Back
              </Text>
              <Text style={[styles.subtitle, { color: theme.subtext }]}>
                Sign in to continue your journey
              </Text>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Email Address
                </Text>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <View>
                      <View
                        style={[
                          styles.inputContainer,
                          {
                            backgroundColor: theme.inputBg,
                            borderColor:
                              focusedField === "email"
                                ? theme.primary
                                : theme.inputBorder,
                            borderWidth: focusedField === "email" ? 2 : 1,
                          },
                          errors.email && styles.inputError,
                        ]}
                      >
                        <Ionicons
                          name="mail"
                          size={20}
                          color={
                            focusedField === "email"
                              ? theme.primary
                              : theme.iconColor
                          }
                        />
                        <TextInput
                          style={[styles.input, { color: theme.text }]}
                          placeholder="your@email.com"
                          placeholderTextColor={theme.subtext}
                          value={value}
                          onChangeText={onChange}
                          onFocus={() => setFocusedField("email")}
                          onBlur={() => {
                            setFocusedField(null);
                            onBlur();
                          }}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          editable={!loading}
                          returnKeyType="next"
                        />
                      </View>
                      {errors.email && (
                        <Text style={styles.errorText}>
                          {errors.email.message}
                        </Text>
                      )}
                    </View>
                  )}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Password
                </Text>
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <View>
                      <View
                        style={[
                          styles.inputContainer,
                          {
                            backgroundColor: theme.inputBg,
                            borderColor:
                              focusedField === "password"
                                ? theme.primary
                                : theme.inputBorder,
                            borderWidth: focusedField === "password" ? 2 : 1,
                          },
                          errors.password && styles.inputError,
                        ]}
                      >
                        <Ionicons
                          name="lock-closed"
                          size={20}
                          color={
                            focusedField === "password"
                              ? theme.primary
                              : theme.iconColor
                          }
                        />
                        <TextInput
                          style={[styles.input, { color: theme.text }]}
                          placeholder="Enter your password"
                          placeholderTextColor={theme.subtext}
                          value={value}
                          onChangeText={onChange}
                          onFocus={() => setFocusedField("password")}
                          onBlur={() => {
                            setFocusedField(null);
                            onBlur();
                          }}
                          secureTextEntry={!showPassword}
                          editable={!loading}
                          returnKeyType="done"
                        />
                        <TouchableOpacity
                          onPress={() => setShowPassword(!showPassword)}
                          style={styles.eyeIcon}
                        >
                          <Ionicons
                            name={showPassword ? "eye-off" : "eye"}
                            size={20}
                            color={theme.iconColor}
                          />
                        </TouchableOpacity>
                      </View>
                      {errors.password && (
                        <Text style={styles.errorText}>
                          {errors.password.message}
                        </Text>
                      )}
                    </View>
                  )}
                />
              </View>

              {/* Remember Me & Forgot Password */}
              <View style={styles.rememberForgotContainer}>
                <TouchableOpacity
                  style={styles.rememberMeContainer}
                  onPress={() => setRememberMe(!rememberMe)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        borderColor: rememberMe
                          ? theme.primary
                          : theme.inputBorder,
                        backgroundColor: rememberMe
                          ? theme.primary
                          : "transparent",
                      },
                    ]}
                  >
                    {rememberMe && (
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    )}
                  </View>
                  <Text style={[styles.rememberMeText, { color: theme.text }]}>
                    Remember me
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleForgotPassword}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.forgotPasswordText,
                      { color: theme.primary },
                    ]}
                  >
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </View>

              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <TouchableOpacity
                  style={[styles.button, loading && styles.buttonDisabled]}
                  onPress={handleSubmit(onSubmit)}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={
                      [theme.primary, theme.primaryDark] as readonly [
                        string,
                        string,
                      ]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <>
                        <Ionicons name="log-in" size={20} color="#fff" />
                        <Text style={styles.buttonText}>Sign In</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              {/* Social Login Divider */}
              <View style={styles.dividerContainer}>
                <View
                  style={[
                    styles.divider,
                    { backgroundColor: theme.inputBorder },
                  ]}
                />
                <Text style={[styles.dividerText, { color: theme.subtext }]}>
                  Or continue with
                </Text>
                <View
                  style={[
                    styles.divider,
                    { backgroundColor: theme.inputBorder },
                  ]}
                />
              </View>

              {/* Social Login Buttons */}
              <View style={styles.socialButtonsContainer}>
                <TouchableOpacity
                  style={[
                    styles.socialButton,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                    },
                    socialLoading === "google" && styles.buttonDisabled,
                  ]}
                  onPress={() => handleSocialLogin("google")}
                  disabled={socialLoading !== null || loading}
                  activeOpacity={0.7}
                >
                  {socialLoading === "google" ? (
                    <ActivityIndicator size="small" color="#DB4437" />
                  ) : (
                    <>
                      <Ionicons name="logo-google" size={24} color="#DB4437" />
                      <Text
                        style={[styles.socialButtonText, { color: theme.text }]}
                      >
                        Google
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.socialButton,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                    },
                    socialLoading === "facebook" && styles.buttonDisabled,
                  ]}
                  onPress={() => handleSocialLogin("facebook")}
                  disabled={socialLoading !== null || loading}
                  activeOpacity={0.7}
                >
                  {socialLoading === "facebook" ? (
                    <ActivityIndicator size="small" color="#1877F2" />
                  ) : (
                    <>
                      <Ionicons
                        name="logo-facebook"
                        size={24}
                        color="#1877F2"
                      />
                      <Text
                        style={[styles.socialButtonText, { color: theme.text }]}
                      >
                        Facebook
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.signupLink}>
                <Text style={[styles.signupText, { color: theme.subtext }]}>
                  {`Don't have an account?`}{" "}
                </Text>
                <TouchableOpacity onPress={() => router.push("/signup")}>
                  <Text
                    style={[styles.signupLinkText, { color: theme.primary }]}
                  >
                    Sign Up
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Debug Link - Remove in production */}
              <TouchableOpacity
                style={styles.debugLink}
                onPress={() => router.push("/debug-env")}
              >
                <Ionicons name="bug" size={14} color={theme.subtext} />
                <Text style={[styles.debugText, { color: theme.subtext }]}>
                  Connection Debug
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: width > 600 ? "20%" : 24,
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },
  logoImage: {
    width: 60,
    height: 60,
  },
  card: {
    borderRadius: 28,
    padding: width > 600 ? 40 : 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  title: {
    fontSize: width > 600 ? 34 : 30,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: width > 600 ? 16 : 15,
    textAlign: "center",
    marginBottom: 32,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputError: {
    borderColor: "#ef4444",
    borderWidth: 2,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: "500",
  },
  eyeIcon: {
    padding: 8,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
    fontWeight: "600",
  },
  button: {
    marginTop: 28,
    borderRadius: 16,
    overflow: "hidden",
    height: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonGradient: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  signupLink: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 28,
  },
  signupText: {
    fontSize: 14,
    fontWeight: "500",
  },
  signupLinkText: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  debugLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    gap: 6,
    opacity: 0.5,
  },
  debugText: {
    fontSize: 12,
    fontWeight: "500",
  },
  rememberForgotContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 8,
  },
  rememberMeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  rememberMeText: {
    fontSize: 14,
    fontWeight: "500",
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 20,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 13,
    fontWeight: "500",
    marginHorizontal: 16,
    letterSpacing: 0.2,
  },
  socialButtonsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  socialButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  socialButtonText: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
