import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  useColorScheme,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

const styles = StyleSheet.create({
  footer: {
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 1200,
    marginHorizontal: "auto",
    width: "100%",
  },
  topSection: {
    marginBottom: 32,
  },
  brandSection: {
    marginBottom: 24,
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  logoText: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
    opacity: 0.85,
  },
  socialLinks: {
    flexDirection: "row",
    gap: 12,
  },
  socialButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  linksSection: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 32,
    gap: 24,
  },
  linkColumn: {
    flex: 1,
    minWidth: 140,
    marginBottom: 20,
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  linkItem: {
    marginBottom: 12,
  },
  linkText: {
    fontSize: 14,
    opacity: 0.8,
  },
  contactSection: {
    paddingVertical: 24,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 24,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  contactText: {
    fontSize: 14,
    flex: 1,
  },
  bottomSection: {
    paddingTop: 20,
  },
  featureHighlight: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  featureText: {
    fontSize: 13,
    opacity: 0.8,
    lineHeight: 18,
  },
  bottomText: {
    textAlign: "center",
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 8,
  },
  legalLinks: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 12,
  },
  legalLink: {
    fontSize: 12,
    opacity: 0.7,
    textDecorationLine: "underline",
  },
});

interface FooterProps {
  showFullFooter?: boolean;
}

export function Footer({ showFullFooter = true }: FooterProps) {
  const colorScheme = useColorScheme();

  const theme = {
    bgGradient:
      colorScheme === "dark"
        ? ([
            "rgba(10, 14, 39, 0.95)",
            "rgba(26, 31, 58, 0.95)",
            "rgba(45, 27, 78, 0.95)",
          ] as const)
        : ([
            "rgba(102, 126, 234, 0.05)",
            "rgba(118, 75, 162, 0.05)",
            "rgba(240, 147, 251, 0.05)",
          ] as const),
    text: colorScheme === "dark" ? "#ffffff" : "#1a1f3a",
    subtext: colorScheme === "dark" ? "rgba(255, 255, 255, 0.7)" : "#6b7280",
    border:
      colorScheme === "dark"
        ? "rgba(102, 126, 234, 0.2)"
        : "rgba(102, 126, 234, 0.15)",
    iconBg:
      colorScheme === "dark"
        ? "rgba(102, 126, 234, 0.15)"
        : "rgba(102, 126, 234, 0.1)",
    featureBg:
      colorScheme === "dark"
        ? "rgba(26, 31, 58, 0.5)"
        : "rgba(255, 255, 255, 0.5)",
  };

  const handleLink = (url: string) => {
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open URL:", err)
    );
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`).catch((err) =>
      console.error("Failed to open email:", err)
    );
  };

  const handlePhone = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch((err) =>
      console.error("Failed to open phone:", err)
    );
  };

  if (!showFullFooter) {
    return (
      <LinearGradient colors={[...theme.bgGradient]} style={styles.footer}>
        <View style={styles.container}>
          <Text style={[styles.bottomText, { color: theme.subtext }]}>
            © {new Date().getFullYear()} ABM Delivery App. All rights reserved.
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[...theme.bgGradient]} style={styles.footer}>
      <View style={styles.container}>
        {/* Brand Section */}
        <View style={styles.topSection}>
          <View style={styles.brandSection}>
            <View style={styles.logo}>
              <View style={[styles.logoIcon, { backgroundColor: "#E53E3E" }]}>
                <Ionicons name="bicycle" size={24} color="#ffffff" />
              </View>
              <Text style={[styles.logoText, { color: theme.text }]}>
                ABM Delivery
              </Text>
            </View>
            <Text style={[styles.tagline, { color: theme.subtext }]}>
              Your trusted partner for seamless logistics and delivery
              management. Connecting delivery companies, drivers, and customers
              in real-time.
            </Text>

            {/* Social Links */}
            <View style={styles.socialLinks}>
              <TouchableOpacity
                style={[
                  styles.socialButton,
                  { borderColor: theme.border, backgroundColor: theme.iconBg },
                ]}
                onPress={() => handleLink("https://facebook.com")}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-facebook" size={20} color="#E53E3E" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.socialButton,
                  { borderColor: theme.border, backgroundColor: theme.iconBg },
                ]}
                onPress={() => handleLink("https://twitter.com")}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-twitter" size={20} color="#E53E3E" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.socialButton,
                  { borderColor: theme.border, backgroundColor: theme.iconBg },
                ]}
                onPress={() => handleLink("https://instagram.com")}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-instagram" size={20} color="#E53E3E" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.socialButton,
                  { borderColor: theme.border, backgroundColor: theme.iconBg },
                ]}
                onPress={() => handleLink("https://linkedin.com")}
                activeOpacity={0.7}
              >
                <Ionicons name="logo-linkedin" size={20} color="#E53E3E" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Links Section */}
        <View style={styles.linksSection}>
          {/* For Companies */}
          <View style={styles.linkColumn}>
            <Text style={[styles.columnTitle, { color: theme.text }]}>
              For Companies
            </Text>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Company Dashboard
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Marketplace Orders
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Driver Management
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Order Tracking
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Pricing Plans
              </Text>
            </TouchableOpacity>
          </View>

          {/* For Drivers */}
          <View style={styles.linkColumn}>
            <Text style={[styles.columnTitle, { color: theme.text }]}>
              For Drivers
            </Text>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Driver Dashboard
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                My Deliveries
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Performance Stats
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Invitations
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Become a Driver
              </Text>
            </TouchableOpacity>
          </View>

          {/* Resources */}
          <View style={styles.linkColumn}>
            <Text style={[styles.columnTitle, { color: theme.text }]}>
              Resources
            </Text>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Help Center
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                API Documentation
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Blog & News
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Community Forum
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                System Status
              </Text>
            </TouchableOpacity>
          </View>

          {/* Company */}
          <View style={styles.linkColumn}>
            <Text style={[styles.columnTitle, { color: theme.text }]}>
              Company
            </Text>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                About Us
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Careers
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Press Kit
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Partners
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkItem} activeOpacity={0.7}>
              <Text style={[styles.linkText, { color: theme.subtext }]}>
                Contact Us
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact Section */}
        <View style={[styles.contactSection, { borderColor: theme.border }]}>
          <Text
            style={[
              styles.columnTitle,
              { color: theme.text, marginBottom: 16 },
            ]}
          >
            Get In Touch
          </Text>

          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handleEmail("support@abmdelivery.com")}
            activeOpacity={0.7}
          >
            <View
              style={[styles.contactIcon, { backgroundColor: theme.iconBg }]}
            >
              <Ionicons name="mail" size={18} color="#E53E3E" />
            </View>
            <Text style={[styles.contactText, { color: theme.subtext }]}>
              support@abmdelivery.com
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handlePhone("+1-800-DELIVERY")}
            activeOpacity={0.7}
          >
            <View
              style={[styles.contactIcon, { backgroundColor: theme.iconBg }]}
            >
              <Ionicons name="call" size={18} color="#10b981" />
            </View>
            <Text style={[styles.contactText, { color: theme.subtext }]}>
              +1 (800) DELIVERY
            </Text>
          </TouchableOpacity>

          <View style={styles.contactItem}>
            <View
              style={[styles.contactIcon, { backgroundColor: theme.iconBg }]}
            >
              <Ionicons name="location" size={18} color="#f59e0b" />
            </View>
            <Text style={[styles.contactText, { color: theme.subtext }]}>
              123 Logistics Avenue, Commerce District, Lagos, Nigeria
            </Text>
          </View>
        </View>

        {/* Feature Highlight */}
        <View
          style={[
            styles.featureHighlight,
            { backgroundColor: theme.featureBg, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.featureTitle, { color: theme.text }]}>
            🚀 Real-Time Order Tracking & Management
          </Text>
          <Text style={[styles.featureText, { color: theme.subtext }]}>
            Experience seamless delivery operations with live tracking,
            automated driver assignment, marketplace order discovery,
            performance analytics, and instant notifications. Built for scale,
            designed for efficiency.
          </Text>
        </View>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          <Text style={[styles.bottomText, { color: theme.subtext }]}>
            © {new Date().getFullYear()} ABM Delivery App. All rights reserved.
          </Text>
          <Text style={[styles.bottomText, { color: theme.subtext }]}>
            Empowering logistics • Connecting communities • Delivering
            excellence
          </Text>

          <View style={styles.legalLinks}>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={[styles.legalLink, { color: theme.subtext }]}>
                Privacy Policy
              </Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={[styles.legalLink, { color: theme.subtext }]}>
                Terms of Service
              </Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={[styles.legalLink, { color: theme.subtext }]}>
                Cookie Policy
              </Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={[styles.legalLink, { color: theme.subtext }]}>
                GDPR Compliance
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}
