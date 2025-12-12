import React, { useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Text,
  TouchableOpacity,
  Image,
  Animated,
  Easing,
  useColorScheme,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useCompanyData } from "@/hooks/useCompanyData";
import { Card, LoadingSpinner } from "@/components/common/Card";
import Ionicons from "@expo/vector-icons/Ionicons";

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  profileCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(102, 126, 234, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(102, 126, 234, 0.1)",
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 6,
  },
  email: {
    fontSize: 15,
    marginBottom: 20,
  },
  editButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    overflow: "hidden",
  },
  editButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  editButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginVertical: 16,
    letterSpacing: 0.3,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  dangerButton: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#ef4444",
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  dangerButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});

export function CompanyProfileScreen() {
  const colorScheme = useColorScheme();
  const { company, loading, refetch } = useCompanyData();
  const [refreshing, setRefreshing] = React.useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme configuration
  const theme = {
    bgGradient: (colorScheme === "dark"
      ? ["#1a1a2e", "#16213e", "#0f172a"]
      : ["#FFFFFF", "#F9FAFB", "#F3F4F6"]) as readonly [string, string, string],
    cardBg: colorScheme === "dark" ? "#2D3748" : "#ffffff",
    text: colorScheme === "dark" ? "#ffffff" : "#2D3748",
    subtext: colorScheme === "dark" ? "#9ca3af" : "#6b7280",
  };

  // Entrance animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, scaleAnim]);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  if (loading) {
    return (
      <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
        <SafeAreaView
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <LoadingSpinner />
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Company Profile
          </Text>
        </Animated.View>

        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#FF8C42"]}
            />
          }
        >
          {/* Profile Card */}
          {company && (
            <>
              <Animated.View
                style={[
                  styles.profileCard,
                  { backgroundColor: theme.cardBg },
                  {
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                  },
                ]}
              >
                <View style={styles.avatar}>
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="business" size={40} color="#FF8C42" />
                  </View>
                </View>
                <Text style={[styles.name, { color: theme.text }]}>
                  {company.name}
                </Text>
                <Text style={[styles.email, { color: theme.subtext }]}>
                  {company.email}
                </Text>
                <TouchableOpacity style={styles.editButton} activeOpacity={0.8}>
                  <LinearGradient
                    colors={["#FF8C42", "#10b981"]}
                    style={styles.editButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Ionicons name="create" size={18} color="#ffffff" />
                    <Text style={styles.editButtonText}>Edit Profile</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              {/* Company Information */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                }}
              >
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Company Information
                </Text>
                <Card>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Company Name
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {company.name}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Email
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {company.email}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Phone
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {company.phone}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Registration Number
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {company.registrationNumber}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Address
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {company.address}
                    </Text>
                  </View>
                </Card>

                {/* Settings */}
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Settings
                </Text>
                <Card>
                  <TouchableOpacity
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingVertical: 14,
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.infoLabel, { color: theme.text }]}>
                      Notifications
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#E53E3E"
                    />
                  </TouchableOpacity>
                  <View
                    style={{
                      borderTopWidth: 1,
                      borderTopColor: "rgba(255, 255, 255, 0.05)",
                    }}
                  />
                  <TouchableOpacity
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingVertical: 14,
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.infoLabel, { color: theme.text }]}>
                      Payment Method
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#FF8C42"
                    />
                  </TouchableOpacity>
                </Card>

                {/* Danger Zone */}
                <TouchableOpacity
                  style={styles.dangerButton}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dangerButtonText}>Logout</Text>
                </TouchableOpacity>
              </Animated.View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
