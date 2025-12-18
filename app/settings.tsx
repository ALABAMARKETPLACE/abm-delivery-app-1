import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Dimensions,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/hooks/useAuth";
import { Colors, Spacing, BorderRadius, FontWeights } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function SettingsScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        onPress: () => {},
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

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={
          isDark
            ? ["#1a1a2e", "#16213e", "#0f172a"]
            : ["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]
        }
        style={StyleSheet.absoluteFill}
      />
      <ScreenHeader title="Settings" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ThemedText type="title" style={styles.sectionTitle}>
          App Settings
        </ThemedText>

        {/* Settings Options */}
        <View style={styles.settingsSection}>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications" size={24} color={Colors.primary} />
              <View>
                <ThemedText style={styles.settingTitle}>
                  Notifications
                </ThemedText>
                <ThemedText style={styles.settingSubtitle}>
                  Manage notification preferences
                </ThemedText>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons
                name="shield-checkmark"
                size={24}
                color={Colors.primary}
              />
              <View>
                <ThemedText style={styles.settingTitle}>
                  Privacy & Security
                </ThemedText>
                <ThemedText style={styles.settingSubtitle}>
                  Control your privacy settings
                </ThemedText>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="language" size={24} color={Colors.primary} />
              <View>
                <ThemedText style={styles.settingTitle}>Language</ThemedText>
                <ThemedText style={styles.settingSubtitle}>English</ThemedText>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out" size={20} color={Colors.textOnPrimary} />
          <ThemedText style={styles.logoutButtonText}>Logout</ThemedText>
        </TouchableOpacity>

        {/* Footer with full width */}
        <View style={styles.footerContainer}>
          <Footer />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  settingsSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  settingTitle: {
    fontWeight: FontWeights.semibold,
    marginBottom: Spacing.micro,
  },
  settingSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  logoutButton: {
    flexDirection: "row",
    backgroundColor: Colors.error,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  logoutButtonText: {
    color: Colors.textOnPrimary,
    fontWeight: FontWeights.bold,
    fontSize: 16,
  },
  footerContainer: {
    marginTop: Spacing.xl,
    marginHorizontal: -Spacing.lg,
    width: width,
  },
});
