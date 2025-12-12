import React from "react";
import { TextInput, StyleSheet, TextInputProps } from "react-native";

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: "#1f2937",
    backgroundColor: "#ffffff",
  },
});

const DEFAULT_PLACEHOLDER_COLOR = "#9ca3af";

interface InputProps extends TextInputProps {
  variant?: "default" | "error" | "success";
}
export function Input({
  variant = "default",
  style,
  placeholderTextColor = DEFAULT_PLACEHOLDER_COLOR,
  ...props
}: InputProps) {
  return (
    <TextInput
      style={[
        styles.input,
        variant === "error" && { borderColor: "#ef4444" },
        variant === "success" && { borderColor: "#10b981" },
        style,
      ]}
      placeholderTextColor={placeholderTextColor}
      {...props}
    />
  );
}
