import React, { useState, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Modal,
  Animated,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { ThemedText } from "@/components/themed-text";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useAuth } from "@/hooks/useAuth";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AuthService } from "@/src/services/auth.service";
import Toast from "react-native-toast-message";
import { DriversService } from "@/src/services/drivers.service";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Editable fields
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [licenseNumber, setLicenseNumber] = useState(user?.licenseNumber || "");
  const [vehicleNumber, setVehicleNumber] = useState(user?.vehicleNumber || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [companyAddress, setCompanyAddress] = useState(
    user?.companyAddress || ""
  );
  const [companyPhone, setCompanyPhone] = useState(user?.companyPhone || "");

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const theme = {
    bg: isDark ? "#0f172a" : "#FFFFFF",
    cardBg: isDark ? "#1e293b" : "#FFFFFF",
    text: isDark ? "#f1f5f9" : "#1e293b",
    textSecondary: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e2e8f0",
    inputBg: isDark ? "#0f172a" : "#f8fafc",
    gradient: (isDark
      ? ["#1a1a2e", "#16213e", "#0f172a"]
      : ["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]) as readonly [
      string,
      string,
      string,
      ...string[],
    ],
    primary: "#FF8C42",
  };

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setLicenseNumber(user.licenseNumber || "");
      setVehicleNumber(user.vehicleNumber || "");
      setCompanyName(user.companyName || "");
      setCompanyAddress(user.companyAddress || "");
      setCompanyPhone(user.companyPhone || "");
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
    Animated.timing(fadeAnim, {
      toValue: 0.95,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleCancel = () => {
    // Reset to original values
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setLicenseNumber(user.licenseNumber || "");
      setVehicleNumber(user.vehicleNumber || "");
      setCompanyName(user.companyName || "");
      setCompanyAddress(user.companyAddress || "");
      setCompanyPhone(user.companyPhone || "");
    }
    setIsEditing(false);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "First name and last name are required",
      });
      return;
    }

    setIsSaving(true);
    try {
      const updateData: any = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        address: address.trim(),
      };

      // Add role-specific fields
      if (user?.role === "driver") {
        updateData.licenseNumber = licenseNumber.trim();
        updateData.vehicleNumber = vehicleNumber.trim();
        updateData.driverAddress = address.trim();
        updateData.driverPhone = phone.trim();

        // Update driver table as well
        if (user.id) {
          await DriversService.updateDriver(user.id, {
            phone: phone.trim(),
            licenseNumber: licenseNumber.trim(),
            vehicleNumber: vehicleNumber.trim(),
          });
        }
      } else if (user?.role === "company") {
        updateData.companyName = companyName.trim();
        updateData.companyAddress = companyAddress.trim();
        updateData.companyPhone = companyPhone.trim();
      }

      const response = await AuthService.updateProfile(updateData);

      if (response.success) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Profile updated successfully",
        });
        if (updateUser) {
          updateUser(response.data);
        }
        setIsEditing(false);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Failed to update profile",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "All password fields are required",
      });
      return;
    }

    if (newPassword.length < 8) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Password must be at least 8 characters",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "New passwords do not match",
      });
      return;
    }

    setIsSaving(true);
    try {
      const response = await AuthService.changePassword(
        currentPassword,
        newPassword
      );
      if (response.success) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Password changed successfully",
        });
        setShowPasswordModal(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Failed to change password",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
        style: "destructive",
      },
    ]);
  };

  const renderEditableField = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    icon: keyof typeof Ionicons.glyphMap,
    placeholder?: string,
    multiline?: boolean,
    keyboardType?: any
  ) => (
    <View style={styles.fieldContainer}>
      <View style={styles.fieldHeader}>
        <Ionicons name={icon} size={18} color={theme.primary} />
        <ThemedText style={[styles.fieldLabel, { color: theme.textSecondary }]}>
          {label}
        </ThemedText>
      </View>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.inputBg,
            color: theme.text,
            borderColor: theme.border,
            opacity: isEditing ? 1 : 0.7,
          },
          multiline && styles.multilineInput,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor={theme.textSecondary}
        editable={isEditing}
        multiline={multiline}
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient
        colors={theme.gradient}
        locations={[0, 0.3, 0.6, 1]}
        style={styles.gradient}
      >
        <ScreenHeader title="Profile" />

        {/* Decorative circles */}
        <View style={[styles.decorativeCircle, styles.decorativeCircle1]} />
        <View style={[styles.decorativeCircle, styles.decorativeCircle2]} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Header */}
          <Animated.View style={[styles.profileCard, { opacity: fadeAnim }]}>
            <LinearGradient
              colors={[theme.cardBg, isDark ? "#1e293b" : "#fafafa"]}
              style={[
                styles.profileCardGradient,
                { borderColor: theme.border },
              ]}
            >
              <View style={styles.profileHeader}>
                <View
                  style={[
                    styles.profileAvatar,
                    { backgroundColor: theme.primary },
                  ]}
                >
                  <ThemedText style={styles.avatarText}>
                    {firstName?.[0]?.toUpperCase() || "U"}
                    {lastName?.[0]?.toUpperCase() || ""}
                  </ThemedText>
                </View>
                <View style={styles.profileInfo}>
                  <ThemedText
                    type="title"
                    style={[styles.userName, { color: theme.text }]}
                  >
                    {firstName} {lastName}
                  </ThemedText>
                  <ThemedText
                    style={[styles.userEmail, { color: theme.textSecondary }]}
                  >
                    {user?.email}
                  </ThemedText>
                  <View
                    style={[
                      styles.roleBadge,
                      { backgroundColor: theme.primary + "20" },
                    ]}
                  >
                    <ThemedText
                      style={[styles.roleText, { color: theme.primary }]}
                    >
                      {user?.role?.replace(/_/g, " ").toUpperCase()}
                    </ThemedText>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Editable Fields */}
          <Animated.View style={[styles.fieldsSection, { opacity: fadeAnim }]}>
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: theme.cardBg, borderColor: theme.border },
              ]}
            >
              <View style={styles.sectionHeader}>
                <ThemedText
                  style={[styles.sectionTitle, { color: theme.text }]}
                >
                  Personal Information
                </ThemedText>
                {!isEditing && (
                  <TouchableOpacity
                    onPress={handleEdit}
                    style={styles.editButton}
                  >
                    <Ionicons name="pencil" size={18} color={theme.primary} />
                    <ThemedText
                      style={[styles.editButtonText, { color: theme.primary }]}
                    >
                      Edit
                    </ThemedText>
                  </TouchableOpacity>
                )}
              </View>

              {renderEditableField(
                "First Name",
                firstName,
                setFirstName,
                "person-outline"
              )}
              {renderEditableField(
                "Last Name",
                lastName,
                setLastName,
                "person-outline"
              )}
              {renderEditableField(
                "Phone",
                phone,
                setPhone,
                "call-outline",
                "+234 XXX XXX XXXX",
                false,
                "phone-pad"
              )}
              {renderEditableField(
                "Address",
                address,
                setAddress,
                "location-outline",
                "Enter your address",
                true
              )}

              {/* Driver-specific fields */}
              {user?.role === "driver" && (
                <>
                  {renderEditableField(
                    "License Number",
                    licenseNumber,
                    setLicenseNumber,
                    "card-outline",
                    "DL123456"
                  )}
                  {renderEditableField(
                    "Vehicle Number",
                    vehicleNumber,
                    setVehicleNumber,
                    "car-outline",
                    "ABC-123-XYZ"
                  )}
                </>
              )}

              {/* Company-specific fields */}
              {user?.role === "company" && (
                <>
                  {renderEditableField(
                    "Company Name",
                    companyName,
                    setCompanyName,
                    "business-outline"
                  )}
                  {renderEditableField(
                    "Company Address",
                    companyAddress,
                    setCompanyAddress,
                    "location-outline",
                    "Company address",
                    true
                  )}
                  {renderEditableField(
                    "Company Phone",
                    companyPhone,
                    setCompanyPhone,
                    "call-outline",
                    "+234 XXX XXX XXXX",
                    false,
                    "phone-pad"
                  )}
                </>
              )}
            </View>
          </Animated.View>

          {/* Action Buttons */}
          {isEditing && (
            <Animated.View
              style={[styles.actionButtons, { opacity: fadeAnim }]}
            >
              <TouchableOpacity
                style={[styles.cancelButton, { borderColor: theme.border }]}
                onPress={handleCancel}
                disabled={isSaving}
              >
                <ThemedText
                  style={[styles.cancelButtonText, { color: theme.text }]}
                >
                  Cancel
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: theme.primary }]}
                onPress={handleSave}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                    <ThemedText style={styles.saveButtonText}>
                      Save Changes
                    </ThemedText>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Security Section */}
          {!isEditing && (
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: theme.cardBg, borderColor: theme.border },
              ]}
            >
              <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
                Security
              </ThemedText>
              <TouchableOpacity
                style={[styles.securityButton, { borderColor: theme.border }]}
                onPress={() => setShowPasswordModal(true)}
              >
                <View style={styles.securityButtonLeft}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={24}
                    color={theme.primary}
                  />
                  <View>
                    <ThemedText
                      style={[
                        styles.securityButtonTitle,
                        { color: theme.text },
                      ]}
                    >
                      Change Password
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.securityButtonSubtitle,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Update your password
                    </ThemedText>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.textSecondary}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* Logout Button */}
          {!isEditing && (
            <View style={styles.logoutContainer}>
              <TouchableOpacity
                style={[styles.logoutButton, { borderColor: "#ef4444" }]}
                onPress={handleLogout}
              >
                <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                <ThemedText
                  style={[styles.logoutButtonText, { color: "#ef4444" }]}
                >
                  Logout
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* Password Change Modal */}
        <Modal
          visible={showPasswordModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPasswordModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
            >
              <View style={styles.modalHeader}>
                <ThemedText style={[styles.modalTitle, { color: theme.text }]}>
                  Change Password
                </ThemedText>
                <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                  <Ionicons name="close" size={28} color={theme.text} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.passwordField}>
                  <ThemedText
                    style={[
                      styles.passwordLabel,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Current Password
                  </ThemedText>
                  <View
                    style={[
                      styles.passwordInput,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <TextInput
                      style={[styles.passwordTextInput, { color: theme.text }]}
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      placeholder="Enter current password"
                      placeholderTextColor={theme.textSecondary}
                      secureTextEntry={!showCurrentPassword}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                    >
                      <Ionicons
                        name={
                          showCurrentPassword
                            ? "eye-off-outline"
                            : "eye-outline"
                        }
                        size={22}
                        color={theme.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.passwordField}>
                  <ThemedText
                    style={[
                      styles.passwordLabel,
                      { color: theme.textSecondary },
                    ]}
                  >
                    New Password
                  </ThemedText>
                  <View
                    style={[
                      styles.passwordInput,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <TextInput
                      style={[styles.passwordTextInput, { color: theme.text }]}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      placeholder="Enter new password"
                      placeholderTextColor={theme.textSecondary}
                      secureTextEntry={!showNewPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowNewPassword(!showNewPassword)}
                    >
                      <Ionicons
                        name={
                          showNewPassword ? "eye-off-outline" : "eye-outline"
                        }
                        size={22}
                        color={theme.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.passwordField}>
                  <ThemedText
                    style={[
                      styles.passwordLabel,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Confirm New Password
                  </ThemedText>
                  <View
                    style={[
                      styles.passwordInput,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <TextInput
                      style={[styles.passwordTextInput, { color: theme.text }]}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Confirm new password"
                      placeholderTextColor={theme.textSecondary}
                      secureTextEntry={!showConfirmPassword}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      <Ionicons
                        name={
                          showConfirmPassword
                            ? "eye-off-outline"
                            : "eye-outline"
                        }
                        size={22}
                        color={theme.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  style={[
                    styles.changePasswordButton,
                    { backgroundColor: theme.primary },
                  ]}
                  onPress={handleChangePassword}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <ThemedText style={styles.changePasswordButtonText}>
                      Change Password
                    </ThemedText>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  decorativeCircle: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.15,
  },
  decorativeCircle1: {
    width: 250,
    height: 250,
    backgroundColor: "#FF8C42",
    top: -100,
    right: -80,
  },
  decorativeCircle2: {
    width: 180,
    height: 180,
    backgroundColor: "#FF6B35",
    bottom: 100,
    left: -60,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  profileCard: {
    marginBottom: 20,
  },
  profileCardGradient: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFF",
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    marginBottom: 4,
    fontSize: 22,
    fontWeight: "700",
  },
  userEmail: {
    fontSize: 14,
    marginBottom: 8,
  },
  roleBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: "700",
  },
  fieldsSection: {
    marginBottom: 20,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  saveButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  securityButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  securityButtonLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  securityButtonTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  securityButtonSubtitle: {
    fontSize: 13,
  },
  logoutContainer: {
    marginTop: 12,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 14,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  passwordField: {
    marginBottom: 20,
  },
  passwordLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  passwordInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  passwordTextInput: {
    flex: 1,
    fontSize: 16,
  },
  changePasswordButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  changePasswordButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
