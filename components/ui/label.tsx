import React from "react";
import { Text, StyleSheet } from "react-native";

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
});

interface LabelProps {
  children: string | React.ReactNode;
  htmlFor?: string;
}

export function Label({ children, htmlFor }: LabelProps) {
  return <Text style={styles.label}>{children}</Text>;
}
