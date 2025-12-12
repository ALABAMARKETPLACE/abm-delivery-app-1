import React, { useState, useRef } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  Pressable,
  useColorScheme,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Spacing } from "@/constants/theme";

interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export default function OTPInput({
  length = 6,
  value,
  onChange,
  error,
  disabled = false,
}: OTPInputProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);

  const theme = {
    bg: isDark ? "#1f2937" : "#ffffff",
    border: isDark ? "#374151" : "#e5e7eb",
    borderFocus: isDark ? "#3b82f6" : "#2563eb",
    borderError: isDark ? "#ef4444" : "#dc2626",
    text: isDark ? "#f9fafb" : "#111827",
    textMuted: isDark ? "#6b7280" : "#9ca3af",
    cellBg: isDark ? "#111827" : "#f9fafb",
    cellFilled: isDark ? "#1e3a8a" : "#dbeafe",
    gradientStart: isDark ? "#1e3a8a" : "#3b82f6",
    gradientEnd: isDark ? "#7c3aed" : "#8b5cf6",
  };

  const handleChange = (text: string) => {
    const sanitized = text
      .replace(/[^0-9A-Za-z]/g, "")
      .toUpperCase()
      .slice(0, length);
    onChange(sanitized);
  };

  const cells = Array.from({ length }, (_, i) => {
    const char = value[i] || "";
    const isActive = isFocused && i === value.length;

    return (
      <View
        key={i}
        style={[
          styles.cell,
          {
            backgroundColor: char ? theme.cellFilled : theme.cellBg,
            borderColor: error
              ? theme.borderError
              : isActive
                ? theme.borderFocus
                : theme.border,
            borderWidth: isActive ? 2 : 1.5,
          },
        ]}
      >
        <Text style={[styles.cellText, { color: theme.text }]}>{char}</Text>
        {char && !error && (
          <View style={styles.checkmark}>
            <Ionicons name="checkmark-circle" size={14} color="#10b981" />
          </View>
        )}
      </View>
    );
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.gradientStart, theme.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBorder}
      >
        <View style={[styles.contentWrapper, { backgroundColor: theme.bg }]}>
          <View style={styles.header}>
            <LinearGradient
              colors={[theme.gradientStart, theme.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconGradient}
            >
              <Ionicons name="shield-checkmark" size={20} color="#fff" />
            </LinearGradient>
            <Text style={[styles.headerText, { color: theme.text }]}>
              Verification Code
            </Text>
          </View>

          <Pressable
            style={styles.inputContainer}
            onPress={() => inputRef.current?.focus()}
            disabled={disabled}
          >
            {cells}
          </Pressable>

          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            keyboardType="default"
            maxLength={length}
            editable={!disabled}
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            style={styles.hiddenInput}
          />

          {error && (
            <View
              style={[
                styles.messageContainer,
                {
                  backgroundColor: isDark
                    ? "rgba(127, 29, 29, 0.3)"
                    : "rgba(254, 242, 242, 0.8)",
                },
              ]}
            >
              <Ionicons
                name="alert-circle"
                size={16}
                color={theme.borderError}
              />
              <Text style={[styles.messageText, { color: theme.borderError }]}>
                {error}
              </Text>
            </View>
          )}

          {!error && value.length === length && (
            <View
              style={[
                styles.messageContainer,
                {
                  backgroundColor: isDark
                    ? "rgba(6, 78, 59, 0.3)"
                    : "rgba(240, 253, 244, 0.8)",
                },
              ]}
            >
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={[styles.messageText, { color: "#10b981" }]}>
                Code complete
              </Text>
            </View>
          )}

          <Pressable
            style={[styles.helperButton, { backgroundColor: theme.cellBg }]}
            onPress={() => inputRef.current?.focus()}
            disabled={disabled}
          >
            <Ionicons name="create-outline" size={16} color={theme.textMuted} />
            <Text style={[styles.helperText, { color: theme.textMuted }]}>
              Tap to enter code
            </Text>
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  gradientBorder: {
    padding: 2,
    borderRadius: 20,
  },
  contentWrapper: {
    borderRadius: 18,
    padding: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  iconGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  inputContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  cell: {
    width: 48,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  cellText: {
    fontSize: 24,
    fontWeight: "700",
  },
  checkmark: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#fff",
    borderRadius: 10,
  },
  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: 1,
    height: 1,
  },
  messageContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 10,
    gap: 6,
  },
  messageText: {
    fontSize: 13,
    fontWeight: "600",
  },
  helperButton: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
  },
  helperText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
// import React, { useState, useRef } from "react";
// import {
//   View,
//   TextInput,
//   StyleSheet,
//   Text,
//   Pressable,
//   useColorScheme,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { Spacing } from "@/constants/theme";

// interface OTPInputProps {
//   length?: number;
//   value: string;
//   onChange: (value: string) => void;
//   error?: string;
//   disabled?: boolean;
// }

// export default function OTPInput({
//   length = 6,
//   value,
//   onChange,
//   error,
//   disabled = false,
// }: OTPInputProps) {
//   const colorScheme = useColorScheme();
//   const isDark = colorScheme === "dark";
//   const inputRef = useRef<TextInput>(null);
//   const [isFocused, setIsFocused] = useState(false);

//   const theme = {
//     bg: isDark ? "#1f2937" : "#ffffff",
//     border: isDark ? "#374151" : "#e5e7eb",
//     borderFocus: isDark ? "#3b82f6" : "#2563eb",
//     borderError: isDark ? "#ef4444" : "#dc2626",
//     text: isDark ? "#f9fafb" : "#111827",
//     textMuted: isDark ? "#6b7280" : "#9ca3af",
//     cellBg: isDark ? "#111827" : "#f9fafb",
//     cellFilled: isDark ? "#1e3a8a" : "#dbeafe",
//   };

//   const handleChange = (text: string) => {
//     const sanitized = text
//       .replace(/[^0-9A-Za-z]/g, "")
//       .toUpperCase()
//       .slice(0, length);
//     onChange(sanitized);
//   };

//   const cells = Array.from({ length }, (_, i) => {
//     const char = value[i] || "";
//     const isActive = isFocused && i === value.length;

//     return (
//       <View
//         key={i}
//         style={[
//           styles.cell,
//           {
//             backgroundColor: char ? theme.cellFilled : theme.cellBg,
//             borderColor: error
//               ? theme.borderError
//               : isActive
//                 ? theme.borderFocus
//                 : theme.border,
//             borderWidth: isActive ? 2 : 1.5,
//           },
//         ]}
//       >
//         <Text style={[styles.cellText, { color: theme.text }]}>{char}</Text>
//       </View>
//     );
//   });

//   return (
//     <View style={styles.container}>
//       <Pressable
//         style={styles.inputContainer}
//         onPress={() => inputRef.current?.focus()}
//         disabled={disabled}
//       >
//         {cells}
//       </Pressable>

//       <TextInput
//         ref={inputRef}
//         value={value}
//         onChangeText={handleChange}
//         onFocus={() => setIsFocused(true)}
//         onBlur={() => setIsFocused(false)}
//         keyboardType="default"
//         maxLength={length}
//         editable={!disabled}
//         autoCapitalize="characters"
//         autoCorrect={false}
//         autoComplete="off"
//         style={styles.hiddenInput}
//       />

//       {error && (
//         <View style={styles.errorContainer}>
//           <Ionicons name="alert-circle" size={16} color={theme.borderError} />
//           <Text style={[styles.errorText, { color: theme.borderError }]}>
//             {error}
//           </Text>
//         </View>
//       )}

//       {!error && value.length === length && (
//         <View style={styles.successContainer}>
//           <Ionicons name="checkmark-circle" size={16} color="#10b981" />
//           <Text style={[styles.successText, { color: "#10b981" }]}>
//             Code verified
//           </Text>
//         </View>
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     marginVertical: Spacing.md,
//   },
//   inputContainer: {
//     flexDirection: "row",
//     justifyContent: "center",
//     gap: 8,
//   },
//   cell: {
//     width: 48,
//     height: 56,
//     borderRadius: 12,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   cellText: {
//     fontSize: 24,
//     fontWeight: "600",
//   },
//   hiddenInput: {
//     position: "absolute",
//     opacity: 0,
//     width: 1,
//     height: 1,
//   },
//   errorContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: 12,
//     gap: 6,
//   },
//   errorText: {
//     fontSize: 14,
//     fontWeight: "500",
//   },
//   successContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: 12,
//     gap: 6,
//   },
//   successText: {
//     fontSize: 14,
//     fontWeight: "500",
//     color: "#10b981",
//   },
// });
