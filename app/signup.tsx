import AlabaLogo from "@/components/AlabaLogo";
import { Colors, FontSizes, Spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { apiClient } from "@/src/api/clients";
import { API } from "@/src/config/api";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

const { width } = Dimensions.get("window");

interface SignupForm {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
  role: string;
  code?: string;
  companyName?: string;
  companyDescription?: string;
  registrationNumber?: string;
  companyAddress?: string;
  companyPhone?: string;
  licenseNumber?: string;
  vehicleNumber?: string;
  driverAddress?: string;
  driverPhone?: string;
}

type FieldProps = {
  field: {
    onChange: (value: string) => void;
    onBlur: () => void;
    value: string;
  };
};

export default function SignupScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState("buyer");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;

  // Theme colors
  const theme = {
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
    text: isDark ? "#f1f5f9" : "#1f2937",
    subtext: isDark ? "#94a3b8" : "#6b7280",
    inputBg: isDark ? "#0f1729" : "#f8f9ff",
    inputBorder: isDark ? "#374151" : "#e0e4f5",
    iconColor: isDark ? "#9ca3af" : "#6b7280",
    pickerBg: isDark ? "#0f1729" : "#f8f9ff",
    accent: "#FF8C42",
  };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SignupForm>({
    defaultValues: { code: "+971", role: "buyer" },
  });

  const selectedRoleValue = watch("role");

  // Entrance animations
  useEffect(() => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true);
    setError(null);

    try {
      if (data.password !== data.confirm) {
        setError("Passwords do not match");
        setIsLoading(false);
        return;
      }

      if (data.password.length < 6) {
        setError("Password must be at least 6 characters long");
        setIsLoading(false);
        return;
      }

      if (data.role === "company") {
        if (
          !data.companyName ||
          !data.registrationNumber ||
          !data.companyAddress ||
          !data.companyPhone
        ) {
          setError("Please fill in all required company fields");
          setIsLoading(false);
          return;
        }
      }

      if (data.role === "driver") {
        if (
          !data.licenseNumber ||
          !data.vehicleNumber ||
          !data.driverAddress ||
          !data.driverPhone
        ) {
          setError("Please fill in all required driver fields");
          setIsLoading(false);
          return;
        }
      }

      const roleMapping: Record<string, string> = {
        buyer: "buyer",
        seller: "seller",
        driver: "driver",
        delivery_company: "company",
        company: "company",
      };
      const mappedRole = roleMapping[data.role] || "buyer";

      const body = {
        email: data.email.toLowerCase().trim(),
        password: data.password,
        firstName: data.firstname.trim(),
        lastName: data.lastname.trim(),
        phone: data.phone.trim(),
        countrycode: data.code,
        role: mappedRole,
        ...(mappedRole === "company" && {
          companyName: data.companyName?.trim(),
          companyDescription: data.companyDescription?.trim(),
          registrationNumber: data.registrationNumber?.trim(),
          companyAddress: data.companyAddress?.trim(),
          companyPhone: data.companyPhone?.trim(),
        }),
        ...(mappedRole === "driver" && {
          licenseNumber: data.licenseNumber?.trim(),
          vehicleNumber: data.vehicleNumber?.trim(),
          driverAddress: data.driverAddress?.trim(),
          driverPhone: data.driverPhone?.trim(),
        }),
      };

      console.log("📋 Signup payload:", { ...body, password: "***" });

      const signupRes = await apiClient.post<any>(API.SIGNUP, body);

      if (signupRes?.success) {
        Toast.show({
          type: "success",
          text1: "Account created successfully!",
          text2: "Please login to continue",
        });

        console.log("✅ Signup successful, redirecting to login");

        setTimeout(() => {
          router.replace("/login");
        }, 1500);
      } else {
        const errorMsg =
          signupRes?.message || "Signup failed. Please try again.";
        console.error("❌ Signup failed:", errorMsg);
        setError(errorMsg);

        Toast.show({
          type: "error",
          text1: "Signup Failed",
          text2: errorMsg,
        });
      }
    } catch (err: any) {
      const errorMsg =
        err?.message ||
        err?.response?.data?.message ||
        "Something went wrong. Please check your connection and try again.";
      console.error("❌ Signup error:", errorMsg, err);
      setError(errorMsg);

      Toast.show({
        type: "error",
        text1: "Error",
        text2: errorMsg,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme.bgGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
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
                <View style={styles.header}>
                  <Text style={[styles.title, { color: theme.text }]}>
                    Create Your Account
                  </Text>
                  <Text style={[styles.subtitle, { color: theme.subtext }]}>
                    Join us and start your journey today
                  </Text>
                </View>

                {/* First Name */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    First Name
                  </Text>
                  <Controller
                    control={control}
                    name="firstname"
                    rules={{ required: "First name is required" }}
                    render={({
                      field: { onChange, onBlur, value },
                    }: FieldProps) => (
                      <View>
                        <View
                          style={[
                            styles.inputContainer,
                            {
                              backgroundColor: theme.inputBg,
                              borderColor: theme.inputBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="person"
                            size={20}
                            color={theme.iconColor}
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="John"
                            placeholderTextColor={theme.subtext}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            editable={!isLoading}
                            returnKeyType="next"
                          />
                        </View>
                        {errors.firstname && (
                          <Text style={styles.errorText}>
                            {errors.firstname.message}
                          </Text>
                        )}
                      </View>
                    )}
                  />
                </View>

                {/* Last Name */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Last Name
                  </Text>
                  <Controller
                    control={control}
                    name="lastname"
                    rules={{ required: "Last name is required" }}
                    render={({
                      field: { onChange, onBlur, value },
                    }: FieldProps) => (
                      <View>
                        <View
                          style={[
                            styles.inputContainer,
                            {
                              backgroundColor: theme.inputBg,
                              borderColor: theme.inputBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="person"
                            size={20}
                            color={theme.iconColor}
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="Doe"
                            placeholderTextColor={theme.subtext}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            editable={!isLoading}
                            returnKeyType="next"
                          />
                        </View>
                        {errors.lastname && (
                          <Text style={styles.errorText}>
                            {errors.lastname.message}
                          </Text>
                        )}
                      </View>
                    )}
                  />
                </View>

                {/* Account Type */}
                <View style={styles.roleCard}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Account Type
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.pickerContainer,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.inputBorder,
                      },
                    ]}
                    onPress={() => setShowRoleModal(true)}
                  >
                    <Ionicons
                      name="briefcase"
                      size={20}
                      color={theme.iconColor}
                      style={styles.inputIcon}
                    />
                    <Text style={[styles.pickerText, { color: theme.text }]}>
                      {selectedRole === "buyer" && "🛒 Buyer"}
                      {selectedRole === "seller" && "🏪 Seller"}
                      {selectedRole === "driver" && "🚗 Driver"}
                      {selectedRole === "company" && "🚚 Delivery Company"}
                    </Text>
                    <Ionicons
                      name="chevron-down"
                      size={20}
                      color={theme.iconColor}
                    />
                  </TouchableOpacity>
                </View>

                {/* Company Fields */}
                {selectedRoleValue === "company" && (
                  <>
                    <Text
                      style={[styles.sectionTitle, { color: theme.primary }]}
                    >
                      Company Information
                    </Text>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        Company Name
                      </Text>
                      <Controller
                        control={control}
                        name="companyName"
                        rules={{
                          required:
                            selectedRoleValue === "company"
                              ? "Company name is required"
                              : false,
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="business"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Your Company Name"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                returnKeyType="next"
                              />
                            </View>
                            {errors.companyName && (
                              <Text style={styles.errorText}>
                                {errors.companyName.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        Registration Number
                      </Text>
                      <Controller
                        control={control}
                        name="registrationNumber"
                        rules={{
                          required:
                            selectedRoleValue === "company"
                              ? "Registration number is required"
                              : false,
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="document-text"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Registration Number"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                returnKeyType="next"
                              />
                            </View>
                            {errors.registrationNumber && (
                              <Text style={styles.errorText}>
                                {errors.registrationNumber.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        Company Address
                      </Text>
                      <Controller
                        control={control}
                        name="companyAddress"
                        rules={{
                          required:
                            selectedRoleValue === "company"
                              ? "Company address is required"
                              : false,
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="location"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Company Address"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                returnKeyType="next"
                                multiline
                              />
                            </View>
                            {errors.companyAddress && (
                              <Text style={styles.errorText}>
                                {errors.companyAddress.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        Company Phone
                      </Text>
                      <Controller
                        control={control}
                        name="companyPhone"
                        rules={{
                          required:
                            selectedRoleValue === "company"
                              ? "Company phone is required"
                              : false,
                          pattern: {
                            value: /^[0-9+\-\s()]+$/,
                            message: "Please enter a valid phone number",
                          },
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="call"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="+234 XXX XXX XXXX"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                keyboardType="phone-pad"
                                returnKeyType="next"
                              />
                            </View>
                            {errors.companyPhone && (
                              <Text style={styles.errorText}>
                                {errors.companyPhone.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                  </>
                )}

                {/* Driver Fields */}
                {selectedRoleValue === "driver" && (
                  <>
                    <Text
                      style={[styles.sectionTitle, { color: theme.primary }]}
                    >
                      Driver Information
                    </Text>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        License Number
                      </Text>
                      <Controller
                        control={control}
                        name="licenseNumber"
                        rules={{
                          required:
                            selectedRoleValue === "driver"
                              ? "License number is required"
                              : false,
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="card"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="License Number"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                returnKeyType="next"
                              />
                            </View>
                            {errors.licenseNumber && (
                              <Text style={styles.errorText}>
                                {errors.licenseNumber.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        Vehicle Number
                      </Text>
                      <Controller
                        control={control}
                        name="vehicleNumber"
                        rules={{
                          required:
                            selectedRoleValue === "driver"
                              ? "Vehicle number is required"
                              : false,
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="car"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Vehicle Number"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                returnKeyType="next"
                              />
                            </View>
                            {errors.vehicleNumber && (
                              <Text style={styles.errorText}>
                                {errors.vehicleNumber.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        Driver Address
                      </Text>
                      <Controller
                        control={control}
                        name="driverAddress"
                        rules={{
                          required:
                            selectedRoleValue === "driver"
                              ? "Driver address is required"
                              : false,
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="location"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="Your Address"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                returnKeyType="next"
                                multiline
                              />
                            </View>
                            {errors.driverAddress && (
                              <Text style={styles.errorText}>
                                {errors.driverAddress.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: theme.text }]}>
                        Driver Phone
                      </Text>
                      <Controller
                        control={control}
                        name="driverPhone"
                        rules={{
                          required:
                            selectedRoleValue === "driver"
                              ? "Driver phone is required"
                              : false,
                          pattern: {
                            value: /^[0-9+\-\s()]+$/,
                            message: "Please enter a valid phone number",
                          },
                        }}
                        render={({
                          field: { onChange, onBlur, value },
                        }: FieldProps) => (
                          <View>
                            <View
                              style={[
                                styles.inputContainer,
                                {
                                  backgroundColor: theme.inputBg,
                                  borderColor: theme.inputBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="call"
                                size={20}
                                color={theme.iconColor}
                                style={styles.inputIcon}
                              />
                              <TextInput
                                style={[styles.input, { color: theme.text }]}
                                placeholder="+234 XXX XXX XXXX"
                                placeholderTextColor={theme.subtext}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                keyboardType="phone-pad"
                                returnKeyType="next"
                              />
                            </View>
                            {errors.driverPhone && (
                              <Text style={styles.errorText}>
                                {errors.driverPhone.message}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                  </>
                )}

                {/* Email */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Email Address
                  </Text>
                  <Controller
                    control={control}
                    name="email"
                    rules={{
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Invalid email",
                      },
                    }}
                    render={({
                      field: { onChange, onBlur, value },
                    }: FieldProps) => (
                      <View>
                        <View
                          style={[
                            styles.inputContainer,
                            {
                              backgroundColor: theme.inputBg,
                              borderColor: theme.inputBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="mail"
                            size={20}
                            color={theme.iconColor}
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="you@example.com"
                            placeholderTextColor={theme.subtext}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            editable={!isLoading}
                            keyboardType="email-address"
                            autoCapitalize="none"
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

                {/* Phone */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Phone Number
                  </Text>
                  <Controller
                    control={control}
                    name="phone"
                    rules={{ required: "Phone number is required" }}
                    render={({
                      field: { onChange, onBlur, value },
                    }: FieldProps) => (
                      <View>
                        <View
                          style={[
                            styles.inputContainer,
                            {
                              backgroundColor: theme.inputBg,
                              borderColor: theme.inputBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="call"
                            size={20}
                            color={theme.iconColor}
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="501234567"
                            placeholderTextColor={theme.subtext}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            editable={!isLoading}
                            keyboardType="phone-pad"
                            returnKeyType="next"
                          />
                        </View>
                        {errors.phone && (
                          <Text style={styles.errorText}>
                            {errors.phone.message}
                          </Text>
                        )}
                      </View>
                    )}
                  />
                </View>

                {/* Password */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Password
                  </Text>
                  <Controller
                    control={control}
                    name="password"
                    rules={{
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Minimum 6 characters",
                      },
                    }}
                    render={({
                      field: { onChange, onBlur, value },
                    }: FieldProps) => (
                      <View>
                        <View
                          style={[
                            styles.inputContainer,
                            {
                              backgroundColor: theme.inputBg,
                              borderColor: theme.inputBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="lock-closed"
                            size={20}
                            color={theme.iconColor}
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="Minimum 6 characters"
                            placeholderTextColor={theme.subtext}
                            secureTextEntry={!showPassword}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            editable={!isLoading}
                            returnKeyType="next"
                          />
                          <TouchableOpacity
                            style={styles.passwordToggle}
                            onPress={() => setShowPassword(!showPassword)}
                          >
                            <Ionicons
                              name={showPassword ? "eye" : "eye-off"}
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

                {/* Confirm Password */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Confirm Password
                  </Text>
                  <Controller
                    control={control}
                    name="confirm"
                    rules={{
                      required: "Please confirm password",
                      validate: (value) =>
                        value === watch("password") || "Passwords do not match",
                    }}
                    render={({
                      field: { onChange, onBlur, value },
                    }: FieldProps) => (
                      <View>
                        <View
                          style={[
                            styles.inputContainer,
                            {
                              backgroundColor: theme.inputBg,
                              borderColor: theme.inputBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="lock-closed"
                            size={20}
                            color={theme.iconColor}
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="Re-enter password"
                            placeholderTextColor={theme.subtext}
                            secureTextEntry={!showConfirm}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            editable={!isLoading}
                            returnKeyType="done"
                          />
                          <TouchableOpacity
                            style={styles.passwordToggle}
                            onPress={() => setShowConfirm(!showConfirm)}
                          >
                            <Ionicons
                              name={showConfirm ? "eye" : "eye-off"}
                              size={20}
                              color={theme.iconColor}
                            />
                          </TouchableOpacity>
                        </View>
                        {errors.confirm && (
                          <Text style={styles.errorText}>
                            {errors.confirm.message}
                          </Text>
                        )}
                      </View>
                    )}
                  />
                </View>

                {error && (
                  <Text style={[styles.errorText, { marginBottom: 16 }]}>
                    {error}
                  </Text>
                )}

                {/* Sign Up Button */}
                <TouchableOpacity
                  style={[styles.button, isLoading && styles.buttonDisabled]}
                  onPress={handleSubmit(onSubmit)}
                  disabled={isLoading}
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
                    {isLoading ? (
                      <ActivityIndicator color="#ffffff" size="small" />
                    ) : (
                      <>
                        <Ionicons name="person-add" size={20} color="#ffffff" />
                        <Text style={styles.buttonText}>Create Account</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Login Link */}
                <View style={styles.loginLink}>
                  <Text style={[styles.loginText, { color: theme.subtext }]}>
                    Already have an account?
                  </Text>
                  <TouchableOpacity onPress={() => router.push("/login")}>
                    <Text
                      style={[styles.loginLinkText, { color: theme.primary }]}
                    >
                      Sign In
                    </Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>

      {/* Account Type Modal */}
      <Modal
        visible={showRoleModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRoleModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowRoleModal(false)}
          />
          <View
            style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Select Account Type
              </Text>
              <TouchableOpacity onPress={() => setShowRoleModal(false)}>
                <Ionicons name="close" size={24} color={theme.iconColor} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              {/* Buyer Option */}
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor:
                      selectedRole === "buyer"
                        ? theme.primary
                        : theme.inputBorder,
                    borderWidth: selectedRole === "buyer" ? 2 : 1,
                  },
                ]}
                onPress={() => {
                  setSelectedRole("buyer");
                  setValue("role", "buyer");
                  setShowRoleModal(false);
                }}
              >
                <View style={styles.roleOptionContent}>
                  <View
                    style={[
                      styles.roleIconContainer,
                      {
                        backgroundColor:
                          selectedRole === "buyer"
                            ? `${theme.primary}1A`
                            : theme.inputBg,
                      },
                    ]}
                  >
                    <Text style={styles.roleEmoji}>🛒</Text>
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={[styles.roleTitle, { color: theme.text }]}>
                      Buyer
                    </Text>
                    <Text
                      style={[styles.roleDescription, { color: theme.subtext }]}
                    >
                      Browse and purchase products
                    </Text>
                  </View>
                </View>
                {selectedRole === "buyer" && (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={theme.primary}
                  />
                )}
              </TouchableOpacity>

              {/* Seller Option */}
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor:
                      selectedRole === "seller"
                        ? theme.primary
                        : theme.inputBorder,
                    borderWidth: selectedRole === "seller" ? 2 : 1,
                  },
                ]}
                onPress={() => {
                  setSelectedRole("seller");
                  setValue("role", "seller");
                  setShowRoleModal(false);
                }}
              >
                <View style={styles.roleOptionContent}>
                  <View
                    style={[
                      styles.roleIconContainer,
                      {
                        backgroundColor:
                          selectedRole === "seller"
                            ? `${theme.primary}1A`
                            : theme.inputBg,
                      },
                    ]}
                  >
                    <Text style={styles.roleEmoji}>🏪</Text>
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={[styles.roleTitle, { color: theme.text }]}>
                      Seller
                    </Text>
                    <Text
                      style={[styles.roleDescription, { color: theme.subtext }]}
                    >
                      Sell products on the platform
                    </Text>
                  </View>
                </View>
                {selectedRole === "seller" && (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={theme.primary}
                  />
                )}
              </TouchableOpacity>

              {/* Driver Option */}
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor:
                      selectedRole === "driver"
                        ? theme.primary
                        : theme.inputBorder,
                    borderWidth: selectedRole === "driver" ? 2 : 1,
                  },
                ]}
                onPress={() => {
                  setSelectedRole("driver");
                  setValue("role", "driver");
                  setShowRoleModal(false);
                }}
              >
                <View style={styles.roleOptionContent}>
                  <View
                    style={[
                      styles.roleIconContainer,
                      {
                        backgroundColor:
                          selectedRole === "driver"
                            ? `${theme.primary}1A`
                            : theme.inputBg,
                      },
                    ]}
                  >
                    <Text style={styles.roleEmoji}>🚗</Text>
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={[styles.roleTitle, { color: theme.text }]}>
                      Driver
                    </Text>
                    <Text
                      style={[styles.roleDescription, { color: theme.subtext }]}
                    >
                      Deliver orders to customers
                    </Text>
                  </View>
                </View>
                {selectedRole === "driver" && (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={theme.primary}
                  />
                )}
              </TouchableOpacity>

              {/* Delivery Company Option */}
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor:
                      selectedRole === "company"
                        ? theme.primary
                        : theme.inputBorder,
                    borderWidth: selectedRole === "company" ? 2 : 1,
                  },
                ]}
                onPress={() => {
                  setSelectedRole("company");
                  setValue("role", "company");
                  setShowRoleModal(false);
                }}
              >
                <View style={styles.roleOptionContent}>
                  <View
                    style={[
                      styles.roleIconContainer,
                      {
                        backgroundColor:
                          selectedRole === "company"
                            ? `${theme.primary}1A`
                            : theme.inputBg,
                      },
                    ]}
                  >
                    <Text style={styles.roleEmoji}>🚚</Text>
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={[styles.roleTitle, { color: theme.text }]}>
                      Delivery Company
                    </Text>
                    <Text
                      style={[styles.roleDescription, { color: theme.subtext }]}
                    >
                      Manage delivery operations
                    </Text>
                  </View>
                </View>
                {selectedRole === "company" && (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={theme.primary}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: width > 600 ? "15%" : Spacing.lg,
    paddingTop: 20,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
    overflow: "hidden",
  },
  logoImage: {
    width: 60,
    height: 60,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    borderRadius: 28,
    padding: width > 600 ? 40 : Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 32,
    elevation: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
  },
  header: { marginBottom: Spacing.lg },
  title: {
    fontSize: width > 600 ? 28 : 26,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  subtitle: {
    fontSize: width > 600 ? 16 : FontSizes.body,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  inputGroup: { marginBottom: Spacing.md },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e0e0e0",
    borderRadius: 16,
    backgroundColor: "#fafafa",
    paddingHorizontal: Spacing.md,
    height: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: { marginRight: Spacing.sm },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 0,
  },
  passwordToggle: { padding: Spacing.xs },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  roleCard: { marginBottom: Spacing.md },
  pickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e0e0e0",
    borderRadius: 16,
    backgroundColor: "#fafafa",
    paddingHorizontal: Spacing.md,
    height: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  pickerText: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: Spacing.lg,
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    width: "100%",
    maxWidth: 500,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 40,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
  },
  modalBody: {
    gap: Spacing.sm,
  },
  roleOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e0e4f5",
    backgroundColor: "#f8f9ff",
    marginBottom: Spacing.xs,
  },
  roleOptionContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  roleIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#f8f9ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  roleEmoji: {
    fontSize: 24,
  },
  roleTextContainer: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 2,
  },
  roleDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  button: {
    borderRadius: 16,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonGradient: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: Spacing.xs,
  },
  loginLink: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.md,
  },
  loginText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  loginLinkText: {
    color: Colors.primary,
    fontWeight: "700",
    marginLeft: 4,
  },
});
