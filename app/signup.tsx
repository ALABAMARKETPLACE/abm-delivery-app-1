// import { useAuth } from "@/hooks/useAuth";
// import useDebounceQuery from "@/src/hooks/useDebounceQuery";
// import { GET, POST } from "@/src/api/clients";
// import { API } from "@/src/config/api";
// import { Picker } from "@react-native-picker/picker";
// import { useRouter } from "expo-router";
// import { useEffect, useState, useRef, useCallback } from "react";
// import { Controller, useForm } from "react-hook-form";
// import {
//   ActivityIndicator,
//   Text,
//   TouchableOpacity,
//   View,
//   StyleSheet,
//   SafeAreaView,
//   TextInput,
//   Animated,
//   Dimensions,
//   ScrollView,
//   Keyboard,
// } from "react-native";
// import Toast from "react-native-toast-message";
// import Ionicons from "@expo/vector-icons/Ionicons";
// import { LinearGradient } from "expo-linear-gradient";
// import { Colors, FontSizes, Spacing } from "@/constants/theme";

// const { width } = Dimensions.get("window");

// interface SignupForm {
//   firstname: string;
//   lastname: string;
//   email: string;
//   phone: string;
//   password: string;
//   confirm: string;
//   role: string;
//   code?: string;
//   companyName?: string;
//   companyDescription?: string;
//   registrationNumber?: string;
//   licenseNumber?: string;
//   vehicleNumber?: string;
// }

// export default function SignupScreen() {
//   const router = useRouter();
//   const { login } = useAuth();
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [phoneTaken, setPhoneTaken] = useState(false);
//   const [emailTaken, setEmailTaken] = useState(false);
//   const scrollViewRef = useRef<ScrollView>(null);
//   const [scrollEnabled, setScrollEnabled] = useState(true);
//   const [selectedRole, setSelectedRole] = useState("user");
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirm, setShowConfirm] = useState(false);
//   const [focusedField, setFocusedField] = useState<string | null>(null);

//   // Animation values
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const logoScale = useRef(new Animated.Value(0.3)).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;

//   const {
//     control,
//     handleSubmit,
//     watch,
//     setValue,
//     formState: { errors },
//   } = useForm<SignupForm>({
//     defaultValues: { code: "+971", role: "user" },
//   });

//   const phoneNumber = watch("phone");
//   const emailId = watch("email");
//   const selectedRoleValue = watch("role");

//   const debouncePhone = useDebounceQuery(phoneNumber, 300);
//   const debounceEmail = useDebounceQuery(emailId, 300);

//   // Memoized handlers to prevent re-renders
//   const handleFocus = useCallback((field: string) => {
//     setFocusedField(field);
//   }, []);

//   const handleBlur = useCallback(() => {
//     setFocusedField(null);
//   }, []);

//   // Disable scroll when keyboard is shown to prevent auto-scrolling
//   useEffect(() => {
//     const keyboardDidShowListener = Keyboard.addListener(
//       "keyboardDidShow",
//       () => {
//         setScrollEnabled(false);
//       }
//     );

//     const keyboardDidHideListener = Keyboard.addListener(
//       "keyboardDidHide",
//       () => {
//         setScrollEnabled(true);
//       }
//     );

//     return () => {
//       keyboardDidShowListener.remove();
//       keyboardDidHideListener.remove();
//     };
//   }, []);

//   // Entrance animations
//   useEffect(() => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 800,
//         useNativeDriver: true,
//       }),
//       Animated.spring(logoScale, {
//         toValue: 1,
//         friction: 4,
//         useNativeDriver: true,
//       }),
//     ]).start();

//     // Button pulse animation
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnim, {
//           toValue: 1.05,
//           duration: 1500,
//           useNativeDriver: true,
//         }),
//         Animated.timing(pulseAnim, {
//           toValue: 1,
//           duration: 1500,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   }, [fadeAnim, logoScale, pulseAnim]);

//   // Phone validation
//   useEffect(() => {
//     const checkPhone = async () => {
//       if (phoneNumber?.length > 8) {
//         try {
//           const res: any = await GET<any>(
//             `${API.USER_CHECK_PHONE}${phoneNumber}`
//           );
//           setPhoneTaken(res?.status ? res?.data : false);
//         } catch {
//           setPhoneTaken(false);
//         }
//       }
//     };
//     checkPhone();
//   }, [debouncePhone, phoneNumber]);

//   // Email validation
//   useEffect(() => {
//     const isValidEmail = (email: string) =>
//       /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

//     const checkEmail = async () => {
//       if (isValidEmail(emailId)) {
//         try {
//           const res: any = await GET<any>(`${API.USER_CHECK_EMAIL}${emailId}`);
//           setEmailTaken(res?.status ? res?.data : false);
//         } catch {
//           setEmailTaken(false);
//         }
//       }
//     };
//     checkEmail();
//   }, [debounceEmail, emailId]);

//   // Submit handler
//   const onSubmit = async (data: SignupForm) => {
//     setIsLoading(true);
//     setError(null);

//     try {
//       const roleMapping: Record<string, string> = {
//         buyer: "user",
//         seller: "seller",
//         driver: "driver",
//         delivery_company: "company",
//         company: "company",
//       };
//       const mappedRole = roleMapping[data.role] || "user";

//       const body = {
//         email: data.email,
//         password: data.password,
//         firstName: data.firstname,
//         lastName: data.lastname,
//         phone: data.phone,
//         countrycode: data.code,
//         role: mappedRole,
//         ...(mappedRole === "company" && {
//           companyName: data.companyName,
//           companyDescription: data.companyDescription,
//           registrationNumber: data.registrationNumber,
//         }),
//         ...(mappedRole === "driver" && {
//           licenseNumber: data.licenseNumber,
//           vehicleNumber: data.vehicleNumber,
//         }),
//       };

//       const signupRes: any = await POST<any>(API.SIGNUP, body);

//       if (signupRes?.status) {
//         Toast.show({ type: "success", text1: "Account created successfully!" });

//         const loginRes = await login({
//           email: data.email,
//           password: data.password,
//         });

//         if (loginRes && loginRes.success) {
//           // Get the user role from the login result
//           const userRole = loginRes.data?.user?.role;
//           console.log("🔐 User role from signup result:", userRole);

//           // Navigate based on user role
//           setTimeout(() => {
//             if (userRole === "delivery_company" || userRole === "company") {
//               console.log("🏢 Navigating to company dashboard");
//               router.replace("/company-dashboard");
//             } else if (userRole === "driver") {
//               console.log("🚗 Navigating to driver dashboard");
//               router.replace("/driver-dashboard");
//             } else {
//               console.log("👤 Navigating to main app");
//               router.replace("/(drawer)");
//             }
//           }, 500);
//         } else {
//           setError("Account created but auto-login failed.");
//         }
//       } else {
//         setError(signupRes?.message || "Signup failed.");
//       }
//     } catch (err: any) {
//       setError(err?.message || "Something went wrong");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <LinearGradient
//         colors={[Colors.primary, Colors.primaryDark, "#9C27B0"]}
//         start={{ x: 0, y: 0 }}
//         end={{ x: 1, y: 1 }}
//         style={styles.gradient}
//       >
//         <SafeAreaView style={{ flex: 1 }}>
//           <ScrollView
//             ref={scrollViewRef}
//             contentContainerStyle={styles.scrollContent}
//             keyboardShouldPersistTaps="handled"
//             scrollEnabled={scrollEnabled}
//             showsVerticalScrollIndicator={false}
//           >
//             {/* Logo */}
//             <Animated.View
//               style={[
//                 styles.logoContainer,
//                 {
//                   opacity: fadeAnim,
//                   transform: [{ scale: logoScale }],
//                 },
//               ]}
//             >
//               <View style={styles.logoCircle}>
//                 <Ionicons name="person-add" size={40} color={Colors.primary} />
//               </View>
//             </Animated.View>

//             {/* Card */}
//             <Animated.View
//               style={[
//                 styles.card,
//                 {
//                   opacity: fadeAnim,
//                 },
//               ]}
//             >
//               <View style={styles.header}>
//                 <Text style={styles.title}>Create Your Account</Text>
//                 <Text style={styles.subtitle}>
//                   Join us and start your journey today
//                 </Text>
//               </View>

//               {/* First Name */}
//               <View style={styles.inputGroup}>
//                 <Text style={styles.label}>First Name</Text>
//                 <Controller
//                   control={control}
//                   name="firstname"
//                   rules={{ required: "First name is required" }}
//                   render={({ field: { onChange, onBlur, value } }) => (
//                     <View style={styles.inputWrapper}>
//                       <View
//                         style={[
//                           styles.inputContainer,
//                           focusedField === "firstname" &&
//                             styles.inputContainerFocused,
//                         ]}
//                       >
//                         <Ionicons
//                           name="person"
//                           size={20}
//                           color={
//                             focusedField === "firstname"
//                               ? Colors.primary
//                               : Colors.textSecondary
//                           }
//                           style={styles.inputIcon}
//                         />
//                         <TextInput
//                           style={styles.input}
//                           placeholder="John"
//                           placeholderTextColor={Colors.textDisabled}
//                           onBlur={() => {
//                             handleBlur();
//                             onBlur();
//                           }}
//                           onFocus={() => handleFocus("firstname")}
//                           onChangeText={onChange}
//                           value={value}
//                           editable={!isLoading}
//                           blurOnSubmit={false}
//                           returnKeyType="next"
//                         />
//                       </View>
//                       {errors.firstname && (
//                         <Text style={styles.errorText}>
//                           {errors.firstname.message}
//                         </Text>
//                       )}
//                     </View>
//                   )}
//                 />
//               </View>

//               {/* Last Name */}
//               <View style={styles.inputGroup}>
//                 <Text style={styles.label}>Last Name</Text>
//                 <Controller
//                   control={control}
//                   name="lastname"
//                   rules={{ required: "Last name is required" }}
//                   render={({ field: { onChange, onBlur, value } }) => (
//                     <View style={styles.inputWrapper}>
//                       <View
//                         style={[
//                           styles.inputContainer,
//                           focusedField === "lastname" &&
//                             styles.inputContainerFocused,
//                         ]}
//                       >
//                         <Ionicons
//                           name="person"
//                           size={20}
//                           color={
//                             focusedField === "lastname"
//                               ? Colors.primary
//                               : Colors.textSecondary
//                           }
//                           style={styles.inputIcon}
//                         />
//                         <TextInput
//                           style={styles.input}
//                           placeholder="Doe"
//                           placeholderTextColor={Colors.textDisabled}
//                           onBlur={() => {
//                             handleBlur();
//                             onBlur();
//                           }}
//                           onFocus={() => handleFocus("lastname")}
//                           onChangeText={onChange}
//                           value={value}
//                           editable={!isLoading}
//                         />
//                       </View>
//                       {errors.lastname && (
//                         <Text style={styles.errorText}>
//                           {errors.lastname.message}
//                         </Text>
//                       )}
//                     </View>
//                   )}
//                 />
//               </View>

//               {/* Account Type */}
//               <View style={styles.roleCard}>
//                 <Text style={styles.roleLabel}>Account Type</Text>
//                 <View
//                   style={[
//                     styles.pickerContainer,
//                     focusedField === "role" && styles.pickerContainerFocused,
//                   ]}
//                 >
//                   <Picker
//                     selectedValue={selectedRole}
//                     onValueChange={(value) => {
//                       setSelectedRole(value);
//                       setValue("role", value);
//                     }}
//                     style={styles.picker}
//                   >
//                     <Picker.Item label="🛒 Buyer" value="buyer" />
//                     <Picker.Item label="🏪 Seller" value="seller" />
//                     <Picker.Item label="🚗 Driver" value="driver" />
//                     <Picker.Item label="🚚 Delivery Company" value="company" />
//                   </Picker>
//                 </View>
//               </View>

//               {/* Company Fields */}
//               {selectedRoleValue === "company" && (
//                 <>
//                   <Text style={styles.sectionTitle}>Company Information</Text>
//                   <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Company Name</Text>
//                     <Controller
//                       control={control}
//                       name="companyName"
//                       rules={{
//                         required:
//                           selectedRoleValue === "company"
//                             ? "Company name is required"
//                             : false,
//                       }}
//                       render={({ field: { onChange, onBlur, value } }) => (
//                         <View style={styles.inputWrapper}>
//                           <View
//                             style={[
//                               styles.inputContainer,
//                               focusedField === "companyName" &&
//                                 styles.inputContainerFocused,
//                             ]}
//                           >
//                             <Ionicons
//                               name="business"
//                               size={20}
//                               color={
//                                 focusedField === "companyName"
//                                   ? Colors.primary
//                                   : Colors.textSecondary
//                               }
//                               style={styles.inputIcon}
//                             />
//                             <TextInput
//                               style={styles.input}
//                               placeholder="Your Company Name"
//                               placeholderTextColor={Colors.textDisabled}
//                               onBlur={() => {
//                                 handleBlur();
//                                 onBlur();
//                               }}
//                               onFocus={() => handleFocus("companyName")}
//                               onChangeText={onChange}
//                               value={value}
//                             />
//                           </View>
//                           {errors.companyName && (
//                             <Text style={styles.errorText}>
//                               {errors.companyName.message}
//                             </Text>
//                           )}
//                         </View>
//                       )}
//                     />
//                   </View>
//                   <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Registration Number</Text>
//                     <Controller
//                       control={control}
//                       name="registrationNumber"
//                       rules={{
//                         required:
//                           selectedRoleValue === "company"
//                             ? "Registration number is required"
//                             : false,
//                       }}
//                       render={({ field: { onChange, onBlur, value } }) => (
//                         <View style={styles.inputWrapper}>
//                           <View
//                             style={[
//                               styles.inputContainer,
//                               focusedField === "regNumber" &&
//                                 styles.inputContainerFocused,
//                             ]}
//                           >
//                             <Ionicons
//                               name="document-text"
//                               size={20}
//                               color={
//                                 focusedField === "regNumber"
//                                   ? Colors.primary
//                                   : Colors.textSecondary
//                               }
//                               style={styles.inputIcon}
//                             />
//                             <TextInput
//                               style={styles.input}
//                               placeholder="Registration Number"
//                               placeholderTextColor={Colors.textDisabled}
//                               onBlur={() => {
//                                 handleBlur();
//                                 onBlur();
//                               }}
//                               onFocus={() => handleFocus("regNumber")}
//                               onChangeText={onChange}
//                               value={value}
//                             />
//                           </View>
//                           {errors.registrationNumber && (
//                             <Text style={styles.errorText}>
//                               {errors.registrationNumber.message}
//                             </Text>
//                           )}
//                         </View>
//                       )}
//                     />
//                   </View>
//                 </>
//               )}

//               {/* Driver Fields */}
//               {selectedRoleValue === "driver" && (
//                 <>
//                   <Text style={styles.sectionTitle}>Driver Information</Text>
//                   <View style={styles.inputGroup}>
//                     <Text style={styles.label}>License Number</Text>
//                     <Controller
//                       control={control}
//                       name="licenseNumber"
//                       rules={{
//                         required:
//                           selectedRoleValue === "driver"
//                             ? "License number is required"
//                             : false,
//                       }}
//                       render={({ field: { onChange, onBlur, value } }) => (
//                         <View style={styles.inputWrapper}>
//                           <View
//                             style={[
//                               styles.inputContainer,
//                               focusedField === "license" &&
//                                 styles.inputContainerFocused,
//                             ]}
//                           >
//                             <Ionicons
//                               name="card"
//                               size={20}
//                               color={
//                                 focusedField === "license"
//                                   ? Colors.primary
//                                   : Colors.textSecondary
//                               }
//                               style={styles.inputIcon}
//                             />
//                             <TextInput
//                               style={styles.input}
//                               placeholder="License Number"
//                               placeholderTextColor={Colors.textDisabled}
//                               onBlur={() => {
//                                 handleBlur();
//                                 onBlur();
//                               }}
//                               onFocus={() => handleFocus("license")}
//                               onChangeText={onChange}
//                               value={value}
//                             />
//                           </View>
//                           {errors.licenseNumber && (
//                             <Text style={styles.errorText}>
//                               {errors.licenseNumber.message}
//                             </Text>
//                           )}
//                         </View>
//                       )}
//                     />
//                   </View>
//                   <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Vehicle Number</Text>
//                     <Controller
//                       control={control}
//                       name="vehicleNumber"
//                       rules={{
//                         required:
//                           selectedRoleValue === "driver"
//                             ? "Vehicle number is required"
//                             : false,
//                       }}
//                       render={({ field: { onChange, onBlur, value } }) => (
//                         <View style={styles.inputWrapper}>
//                           <View
//                             style={[
//                               styles.inputContainer,
//                               focusedField === "vehicle" &&
//                                 styles.inputContainerFocused,
//                             ]}
//                           >
//                             <Ionicons
//                               name="car"
//                               size={20}
//                               color={
//                                 focusedField === "vehicle"
//                                   ? Colors.primary
//                                   : Colors.textSecondary
//                               }
//                               style={styles.inputIcon}
//                             />
//                             <TextInput
//                               style={styles.input}
//                               placeholder="Vehicle Number"
//                               placeholderTextColor={Colors.textDisabled}
//                               onBlur={() => {
//                                 handleBlur();
//                                 onBlur();
//                               }}
//                               onFocus={() => handleFocus("vehicle")}
//                               onChangeText={onChange}
//                               value={value}
//                             />
//                           </View>
//                           {errors.vehicleNumber && (
//                             <Text style={styles.errorText}>
//                               {errors.vehicleNumber.message}
//                             </Text>
//                           )}
//                         </View>
//                       )}
//                     />
//                   </View>
//                 </>
//               )}

//               {/* Email */}
//               <View style={styles.inputGroup}>
//                 <Text style={styles.label}>Email Address</Text>
//                 <Controller
//                   control={control}
//                   name="email"
//                   rules={{
//                     required: "Email is required",
//                     pattern: {
//                       value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
//                       message: "Invalid email",
//                     },
//                   }}
//                   render={({ field: { onChange, onBlur, value } }) => (
//                     <View style={styles.inputWrapper}>
//                       <View
//                         style={[
//                           styles.inputContainer,
//                           focusedField === "email" &&
//                             styles.inputContainerFocused,
//                         ]}
//                       >
//                         <Ionicons
//                           name="mail"
//                           size={20}
//                           color={
//                             focusedField === "email"
//                               ? Colors.primary
//                               : Colors.textSecondary
//                           }
//                           style={styles.inputIcon}
//                         />
//                         <TextInput
//                           style={styles.input}
//                           placeholder="you@example.com"
//                           placeholderTextColor={Colors.textDisabled}
//                           onBlur={() => {
//                             handleBlur();
//                             onBlur();
//                           }}
//                           onFocus={() => handleFocus("email")}
//                           onChangeText={onChange}
//                           value={value}
//                           editable={!isLoading}
//                           keyboardType="email-address"
//                           autoCapitalize="none"
//                         />
//                       </View>
//                       {errors.email && (
//                         <Text style={styles.errorText}>
//                           {errors.email.message}
//                         </Text>
//                       )}
//                       {emailTaken && (
//                         <Text style={styles.errorText}>
//                           Email already in use
//                         </Text>
//                       )}
//                     </View>
//                   )}
//                 />
//               </View>

//               {/* Phone */}
//               <View style={styles.inputGroup}>
//                 <Text style={styles.label}>Phone Number</Text>
//                 <Controller
//                   control={control}
//                   name="phone"
//                   rules={{ required: "Phone number is required" }}
//                   render={({ field: { onChange, onBlur, value } }) => (
//                     <View style={styles.inputWrapper}>
//                       <View
//                         style={[
//                           styles.inputContainer,
//                           focusedField === "phone" &&
//                             styles.inputContainerFocused,
//                         ]}
//                       >
//                         <Ionicons
//                           name="call"
//                           size={20}
//                           color={
//                             focusedField === "phone"
//                               ? Colors.primary
//                               : Colors.textSecondary
//                           }
//                           style={styles.inputIcon}
//                         />
//                         <TextInput
//                           style={styles.input}
//                           placeholder="501234567"
//                           placeholderTextColor={Colors.textDisabled}
//                           onBlur={() => {
//                             handleBlur();
//                             onBlur();
//                           }}
//                           onFocus={() => handleFocus("phone")}
//                           onChangeText={onChange}
//                           value={value}
//                           editable={!isLoading}
//                           keyboardType="phone-pad"
//                         />
//                       </View>
//                       {errors.phone && (
//                         <Text style={styles.errorText}>
//                           {errors.phone.message}
//                         </Text>
//                       )}
//                       {phoneTaken && (
//                         <Text style={styles.errorText}>
//                           Phone already in use
//                         </Text>
//                       )}
//                     </View>
//                   )}
//                 />
//               </View>

//               {/* Password */}
//               <View style={styles.inputGroup}>
//                 <Text style={styles.label}>Password</Text>
//                 <Controller
//                   control={control}
//                   name="password"
//                   rules={{
//                     required: "Password is required",
//                     minLength: {
//                       value: 6,
//                       message: "Minimum 6 characters",
//                     },
//                   }}
//                   render={({ field: { onChange, onBlur, value } }) => (
//                     <View style={styles.inputWrapper}>
//                       <View
//                         style={[
//                           styles.inputContainer,
//                           focusedField === "password" &&
//                             styles.inputContainerFocused,
//                         ]}
//                       >
//                         <Ionicons
//                           name="lock-closed"
//                           size={20}
//                           color={
//                             focusedField === "password"
//                               ? Colors.primary
//                               : Colors.textSecondary
//                           }
//                           style={styles.inputIcon}
//                         />
//                         <TextInput
//                           style={styles.input}
//                           placeholder="Minimum 6 characters"
//                           placeholderTextColor={Colors.textDisabled}
//                           secureTextEntry={!showPassword}
//                           onBlur={() => {
//                             handleBlur();
//                             onBlur();
//                           }}
//                           onFocus={() => handleFocus("password")}
//                           onChangeText={onChange}
//                           value={value}
//                           editable={!isLoading}
//                         />
//                         <TouchableOpacity
//                           style={styles.passwordToggle}
//                           onPress={() => setShowPassword(!showPassword)}
//                         >
//                           <Ionicons
//                             name={showPassword ? "eye" : "eye-off"}
//                             size={20}
//                             color={Colors.textSecondary}
//                           />
//                         </TouchableOpacity>
//                       </View>
//                       {errors.password && (
//                         <Text style={styles.errorText}>
//                           {errors.password.message}
//                         </Text>
//                       )}
//                     </View>
//                   )}
//                 />
//               </View>

//               {/* Confirm Password */}
//               <View style={styles.inputGroup}>
//                 <Text style={styles.label}>Confirm Password</Text>
//                 <Controller
//                   control={control}
//                   name="confirm"
//                   rules={{
//                     required: "Please confirm password",
//                     validate: (value) =>
//                       value === watch("password") || "Passwords do not match",
//                   }}
//                   render={({ field: { onChange, onBlur, value } }) => (
//                     <View style={styles.inputWrapper}>
//                       <View
//                         style={[
//                           styles.inputContainer,
//                           focusedField === "confirm" &&
//                             styles.inputContainerFocused,
//                         ]}
//                       >
//                         <Ionicons
//                           name="lock-closed"
//                           size={20}
//                           color={
//                             focusedField === "confirm"
//                               ? Colors.primary
//                               : Colors.textSecondary
//                           }
//                           style={styles.inputIcon}
//                         />
//                         <TextInput
//                           style={styles.input}
//                           placeholder="Re-enter password"
//                           placeholderTextColor={Colors.textDisabled}
//                           secureTextEntry={!showConfirm}
//                           onBlur={() => {
//                             handleBlur();
//                             onBlur();
//                           }}
//                           onFocus={() => handleFocus("confirm")}
//                           onChangeText={onChange}
//                           value={value}
//                           editable={!isLoading}
//                         />
//                         <TouchableOpacity
//                           style={styles.passwordToggle}
//                           onPress={() => setShowConfirm(!showConfirm)}
//                         >
//                           <Ionicons
//                             name={showConfirm ? "eye" : "eye-off"}
//                             size={20}
//                             color={Colors.textSecondary}
//                           />
//                         </TouchableOpacity>
//                       </View>
//                       {errors.confirm && (
//                         <Text style={styles.errorText}>
//                           {errors.confirm.message}
//                         </Text>
//                       )}
//                     </View>
//                   )}
//                 />
//               </View>

//               {error && (
//                 <Animated.Text
//                   style={[
//                     styles.errorText,
//                     { opacity: fadeAnim, marginBottom: 16 },
//                   ]}
//                 >
//                   {error}
//                 </Animated.Text>
//               )}

//               {/* Sign Up Button */}
//               <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
//                 <TouchableOpacity
//                   style={[styles.button, isLoading && styles.buttonDisabled]}
//                   onPress={handleSubmit(onSubmit)}
//                   disabled={isLoading}
//                   activeOpacity={0.8}
//                 >
//                   <LinearGradient
//                     colors={[Colors.primary, Colors.primaryDark]}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 0 }}
//                     style={styles.buttonGradient}
//                   >
//                     {isLoading ? (
//                       <ActivityIndicator color="#ffffff" size="small" />
//                     ) : (
//                       <>
//                         <Ionicons name="person-add" size={20} color="#ffffff" />
//                         <Text style={styles.buttonText}>Create Account</Text>
//                       </>
//                     )}
//                   </LinearGradient>
//                 </TouchableOpacity>
//               </Animated.View>

//               {/* Login Link */}
//               <View style={styles.loginLink}>
//                 <Text style={styles.loginText}>Already have an account?</Text>
//                 <TouchableOpacity onPress={() => router.push("/login")}>
//                   <Text style={styles.loginLinkText}>Sign In</Text>
//                 </TouchableOpacity>
//               </View>
//             </Animated.View>
//           </ScrollView>
//         </SafeAreaView>
//       </LinearGradient>
//       <Toast />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   gradient: { flex: 1 },
//   scrollContent: {
//     flexGrow: 1,
//     paddingHorizontal: width > 600 ? "15%" : Spacing.lg,
//     paddingTop: 20,
//     paddingBottom: 40,
//   },
//   logoContainer: {
//     alignItems: "center",
//     marginBottom: Spacing.lg,
//     marginTop: Spacing.sm,
//   },
//   logoCircle: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: "rgba(255, 255, 255, 0.98)",
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: Colors.primary,
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.35,
//     shadowRadius: 16,
//     elevation: 10,
//   },
//   card: {
//     backgroundColor: "rgba(255, 255, 255, 0.98)",
//     borderRadius: 24,
//     padding: width > 600 ? 40 : Spacing.lg,
//     marginBottom: Spacing.md,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 12 },
//     shadowOpacity: 0.18,
//     shadowRadius: 28,
//     elevation: 12,
//   },
//   header: { marginBottom: Spacing.lg },
//   title: {
//     fontSize: width > 600 ? 28 : 26,
//     fontWeight: "700",
//     color: Colors.text,
//     marginBottom: Spacing.xs,
//     textAlign: "center",
//   },
//   subtitle: {
//     fontSize: width > 600 ? 16 : FontSizes.body,
//     color: Colors.textSecondary,
//     textAlign: "center",
//     lineHeight: 22,
//   },
//   inputGroup: { marginBottom: Spacing.md },
//   label: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: Colors.text,
//     marginBottom: 10,
//   },
//   inputWrapper: { position: "relative" },
//   inputContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "#e0e0e0",
//     borderRadius: 14,
//     backgroundColor: "#fafafa",
//     paddingHorizontal: Spacing.md,
//     height: 56,
//   },
//   inputContainerFocused: {
//     borderColor: Colors.primary,
//     backgroundColor: "#ffffff",
//     shadowColor: Colors.primary,
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.15,
//     shadowRadius: 10,
//     elevation: 4,
//   },
//   inputIcon: { marginRight: Spacing.sm },
//   input: {
//     flex: 1,
//     fontSize: 16,
//     color: Colors.text,
//     paddingVertical: 0,
//   },
//   passwordToggle: { padding: Spacing.xs },
//   errorText: {
//     color: Colors.error,
//     fontSize: 13,
//     marginTop: Spacing.xs,
//     marginLeft: Spacing.xs,
//   },
//   roleCard: { marginBottom: Spacing.md },
//   roleLabel: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: Colors.text,
//     marginBottom: 10,
//   },
//   pickerContainer: {
//     borderWidth: 2,
//     borderColor: "#e0e0e0",
//     borderRadius: 14,
//     backgroundColor: "#fafafa",
//     paddingLeft: Spacing.xs,
//     overflow: "hidden",
//   },
//   pickerContainerFocused: {
//     borderColor: Colors.primary,
//     backgroundColor: "#ffffff",
//   },
//   picker: { height: 56, color: Colors.text, fontSize: 16 },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: Colors.primary,
//     marginTop: Spacing.lg,
//     marginBottom: Spacing.md,
//   },
//   button: {
//     borderRadius: 14,
//     height: 56,
//     justifyContent: "center",
//     alignItems: "center",
//     marginTop: Spacing.md,
//     marginBottom: Spacing.md,
//     flexDirection: "row",
//     shadowColor: Colors.primary,
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.35,
//     shadowRadius: 12,
//     elevation: 8,
//   },
//   buttonGradient: {
//     width: "100%",
//     height: "100%",
//     borderRadius: 14,
//     justifyContent: "center",
//     alignItems: "center",
//     flexDirection: "row",
//     gap: 8,
//   },
//   buttonDisabled: { opacity: 0.6 },
//   buttonText: {
//     color: "#ffffff",
//     fontSize: 17,
//     fontWeight: "700",
//     marginLeft: Spacing.xs,
//   },
//   loginLink: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     marginTop: Spacing.md,
//   },
//   loginText: {
//     fontSize: 15,
//     color: Colors.textSecondary,
//   },
//   loginLinkText: {
//     color: Colors.primary,
//     fontWeight: "700",
//     marginLeft: 4,
//   },
// });

import { useAuth } from "@/hooks/useAuth";
import { apiClient } from "@/src/api/clients";
import { API } from "@/src/config/api";
import { useRouter } from "expo-router";
import { useEffect, useState, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  SafeAreaView,
  TextInput,
  Dimensions,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  Animated,
  Easing,
  useColorScheme,
  Modal,
} from "react-native";
import Toast from "react-native-toast-message";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, FontSizes, Spacing } from "@/constants/theme";
import AlabaLogo from "@/components/AlabaLogo";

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

  // Note: Backend validation endpoints don't exist yet
  // Phone/email uniqueness will be validated on submit

  // Submit handler
  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true);
    setError(null);

    try {
      const roleMapping: Record<string, string> = {
        buyer: "buyer",
        seller: "seller",
        driver: "driver",
        delivery_company: "company",
        company: "company",
      };
      const mappedRole = roleMapping[data.role] || "buyer";

      const body = {
        email: data.email,
        password: data.password,
        firstName: data.firstname,
        lastName: data.lastname,
        phone: data.phone,
        countrycode: data.code,
        role: mappedRole,
        ...(mappedRole === "company" && {
          companyName: data.companyName,
          companyDescription: data.companyDescription,
          registrationNumber: data.registrationNumber,
          companyAddress: data.companyAddress,
          companyPhone: data.companyPhone,
        }),
        ...(mappedRole === "driver" && {
          licenseNumber: data.licenseNumber,
          vehicleNumber: data.vehicleNumber,
          driverAddress: data.driverAddress,
          driverPhone: data.driverPhone,
        }),
      };

      const signupRes = await apiClient.post<any>(API.SIGNUP, body);

      if (signupRes?.success) {
        Toast.show({ type: "success", text1: "Account created successfully!" });

        const loginRes = await login({
          email: data.email,
          password: data.password,
        });

        if (loginRes && loginRes.success) {
          setTimeout(() => {
            router.replace("/(drawer)");
          }, 500);
        } else {
          setError("Account created but auto-login failed.");
        }
      } else {
        setError(signupRes?.message || "Signup failed.");
      }
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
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
                    render={({ field: { onChange, onBlur, value } }) => (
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
                    render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                        render={({ field: { onChange, onBlur, value } }) => (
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
                    render={({ field: { onChange, onBlur, value } }) => (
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
                    render={({ field: { onChange, onBlur, value } }) => (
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
                    render={({ field: { onChange, onBlur, value } }) => (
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
                    render={({ field: { onChange, onBlur, value } }) => (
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
