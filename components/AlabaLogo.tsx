import { View, StyleSheet, Image } from "react-native";

interface AlabaLogoProps {
  size?: number;
}

export default function AlabaLogo({ size = 60 }: AlabaLogoProps) {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Image
        source={require("@/assets/images/newlogo.jpeg")}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
});
