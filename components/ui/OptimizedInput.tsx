import React, { memo, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing } from "@/constants/theme";

interface OptimizedInputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  isFocused?: boolean;
  onFocusChange?: (focused: boolean) => void;
  showPasswordToggle?: boolean;
  isPasswordVisible?: boolean;
  onPasswordToggle?: () => void;
  disabled?: boolean;
}

const OptimizedInput = memo(
  ({
    label,
    error,
    icon,
    isFocused = false,
    onFocusChange,
    showPasswordToggle,
    isPasswordVisible,
    onPasswordToggle,
    disabled,
    value,
    onChangeText,
    onBlur,
    ...props
  }: OptimizedInputProps) => {
    const handleFocus = useCallback(() => {
      onFocusChange?.(true);
    }, [onFocusChange]);

    const handleBlur = useCallback(
      (e: any) => {
        onFocusChange?.(false);
        onBlur?.(e);
      },
      [onFocusChange, onBlur]
    );

    const handleChangeText = useCallback(
      (text: string) => {
        onChangeText?.(text);
      },
      [onChangeText]
    );

    return (
      <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <View
          style={[
            styles.inputContainer,
            isFocused && styles.inputContainerFocused,
            error && styles.inputContainerError,
          ]}
        >
          {icon && (
            <Ionicons
              name={icon}
              size={20}
              color={isFocused ? Colors.primary : Colors.textSecondary}
              style={styles.icon}
            />
          )}
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={handleChangeText}
            onFocus={handleFocus}
            onBlur={handleBlur}
            editable={!disabled}
            placeholderTextColor={Colors.textDisabled}
            {...props}
          />
          {showPasswordToggle && (
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={onPasswordToggle}
            >
              <Ionicons
                name={isPasswordVisible ? "eye" : "eye-off"}
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison for optimal re-rendering
    return (
      prevProps.value === nextProps.value &&
      prevProps.error === nextProps.error &&
      prevProps.isFocused === nextProps.isFocused &&
      prevProps.disabled === nextProps.disabled &&
      prevProps.isPasswordVisible === nextProps.isPasswordVisible
    );
  }
);

OptimizedInput.displayName = "OptimizedInput";

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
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
    borderRadius: 14,
    backgroundColor: "#fafafa",
    paddingHorizontal: Spacing.md,
    height: 56,
  },
  inputContainerFocused: {
    borderColor: Colors.primary,
    backgroundColor: "#ffffff",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  inputContainerError: {
    borderColor: Colors.error,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 0,
  },
  passwordToggle: {
    padding: Spacing.xs,
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
});

export default OptimizedInput;
