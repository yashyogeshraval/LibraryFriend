import { Modal, View, Pressable, StyleSheet } from "react-native";

import React, { useState } from "react";

import {
  spacing,
  radius,
  border,
  fontSize,
  fontWeight,
  touchTarget,
} from "../constants/tokens";
import ThemedText from "./ThemedText";

import { Picker } from "@react-native-picker/picker";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useTheme } from "../hooks/useTheme";

const ThemedOptionPicker = ({
  options,
  placeholder,
  selectedValue,
  onValueChange,
  style,
}) => {
  const { theme } = useTheme();
  const [optionPickerOpen, setOptionPickerOpen] = useState(false);

  const getLabel = (item) => (typeof item === "string" ? item : item.label);
  const getValue = (item) => (typeof item === "string" ? item : item.value);

  const selectedOption = options?.find((o) => getValue(o) === selectedValue);

  const displayText =
    (selectedOption && getLabel(selectedOption)) || placeholder;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={displayText}
        accessibilityHint="Opens a list of options"
        style={({ pressed }) => [
          styles.picker,
          style,
          {
            backgroundColor: theme.inputBackground,
            borderColor: theme.inputBorder,
          },
          pressed && styles.pressed,
        ]}
        onPress={() => setOptionPickerOpen(true)}
      >
        <ThemedText
          numberOfLines={1}
          style={[
            styles.pickerText,
            { color: selectedOption ? theme.text : theme.iconColor },
          ]}
        >
          {displayText}
        </ThemedText>
        <MaterialCommunityIcons
          size={24}
          name={"chevron-down"}
          color={theme.primary}
        />
      </Pressable>

      <Modal
        visible={optionPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionPickerOpen(false)}
      >
        <View style={styles.modalBackground}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOptionPickerOpen(false)}
          />
          <View
            style={[styles.modalCard, { backgroundColor: theme.uiBackground }]}
          >
            <Picker
              selectedValue={selectedValue}
              onValueChange={onValueChange}
              itemStyle={{ color: theme.text }}
            >
              {placeholder && <Picker.Item label={placeholder} value="" />}
              {options?.map((item) => (
                <Picker.Item
                  key={getValue(item)}
                  label={getLabel(item)}
                  value={getValue(item)}
                  color={theme.text}
                />
              ))}
            </Picker>
            <Pressable
              onPress={() => setOptionPickerOpen(false)}
              style={styles.doneButton}
            >
              <ThemedText style={[styles.doneText, { color: theme.primary }]}>
                Done
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ThemedOptionPicker;

const styles = StyleSheet.create({
  picker: {
    padding: spacing.lg,
    borderWidth: border.width,
    borderRadius: radius.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  pickerText: {
    flex: 1,
    fontSize: fontSize.md,
  },
  pressed: {
    opacity: 0.5,
  },
  modalCard: {
    width: "100%",
    maxWidth: 300,
    borderRadius: radius.lg,
    padding: spacing.sm,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  doneButton: {
    minHeight: touchTarget.min,
    justifyContent: "center",
  },
  doneText: {
    textAlign: "center",
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
});
