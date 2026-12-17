import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { spacing, radius, border, touchTarget } from "../constants/tokens";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ThemedText from "./ThemedText";
import { useTheme } from "../hooks/useTheme";

const ThemedCheckbox = ({ label, isChecked, onValueChange, style }) => {
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      onPress={() => onValueChange(label)}
      style={[styles.row, style]}
    >
      <View
        style={[
          styles.checkbox,
          { borderColor: theme.text },
          isChecked && {
            backgroundColor: theme.primary,
            borderColor: theme.primary,
          },
        ]}
      >
        {isChecked && (
          <MaterialCommunityIcons
            name="check"
            size={18}
            color={theme.buttonText}
          />
        )}
      </View>
      <ThemedText style={styles.label}>{label}</ThemedText>
    </Pressable>
  );
};

export default ThemedCheckbox;

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget.min,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  checkbox: {
    height: 24,
    width: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.width,
    borderRadius: radius.sm,
  },
  label: {
    flex: 1,
  },
});
