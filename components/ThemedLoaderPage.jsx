import React from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import ThemedView from "./ThemedView";
import { useTheme } from "../hooks/useTheme";

const ThemedLoaderPage = () => {
  const { theme } = useTheme();

  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator
        accessibilityLabel="loading"
        size="large"
        color={theme.primary}
      />
    </ThemedView>
  );
};

export default ThemedLoaderPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
