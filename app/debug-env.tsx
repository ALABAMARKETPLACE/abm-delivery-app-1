import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { API_BASE_URL, SOCKET_URL, EXTERNAL_SERVER_URL } from "@/lib/env";

export default function DebugEnvScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🐛 Environment Debug</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>API Configuration</Text>

        <View style={styles.item}>
          <Text style={styles.label}>Primary API URL:</Text>
          <Text style={styles.value}>{API_BASE_URL}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Socket URL:</Text>
          <Text style={styles.value}>{SOCKET_URL}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>External Server URL:</Text>
          <Text style={styles.value}>{EXTERNAL_SERVER_URL}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Environment Variables</Text>

        <View style={styles.item}>
          <Text style={styles.label}>EXPO_PUBLIC_API_URL:</Text>
          <Text style={styles.value}>
            {process.env.EXPO_PUBLIC_API_URL || "Not set"}
          </Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>EXPO_PUBLIC_APP_ENV:</Text>
          <Text style={styles.value}>
            {process.env.EXPO_PUBLIC_APP_ENV || "Not set"}
          </Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>EXPO_PUBLIC_ENABLE_MOCK_DATA:</Text>
          <Text style={styles.value}>
            {process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA || "Not set"}
          </Text>
        </View>
      </View>

      <View style={styles.testSection}>
        <Text style={styles.sectionTitle}>Test Connection</Text>
        <Text style={styles.instructions}>
          Try logging in with any email and password (min 6 chars).
          {"\n\n"}
          If you see &quot;Network Error&quot;, the app is trying to reach:{" "}
          {API_BASE_URL}
          {"\n\n"}
          Expected URL: https://alaba-marketplace-api.onrender.com/api/v1
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#007AFF",
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
  },
  backButton: {
    padding: 10,
  },
  backText: {
    color: "#fff",
    fontSize: 16,
  },
  section: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 15,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  item: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 5,
  },
  value: {
    fontSize: 14,
    color: "#000",
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 5,
    fontFamily: "monospace",
  },
  testSection: {
    backgroundColor: "#fff3cd",
    margin: 15,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ffc107",
  },
  instructions: {
    fontSize: 14,
    color: "#856404",
    lineHeight: 22,
  },
});
