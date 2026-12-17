import React from "react";
import { ActivityIndicator, StyleSheet, View, Modal } from "react-native";
import { useTheme } from "../hooks/useTheme";

const ThemedLoadingModal = ({ isVisible }) => {
  const { theme } = useTheme();

  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={() => {}}
    >
      <View style={styles.container}>
        <ActivityIndicator
          accessibilityLabel="loading"
          size="large"
          color={theme.primary}
        />
      </View>
    </Modal>
  );
};

export default ThemedLoadingModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
});
