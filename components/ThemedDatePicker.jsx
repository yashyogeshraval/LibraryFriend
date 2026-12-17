import { Modal, View, Pressable, StyleSheet } from "react-native";
import React, { useState } from "react";

import {
  spacing,
  radius,
  border,
  fontSize,
  fontWeight,
} from "../constants/tokens";
import ThemedText from "./ThemedText";
import Spacer from "./Spacer";

import { useTheme } from "../hooks/useTheme";

import DateTimePicker from "@react-native-community/datetimepicker";
import { format, parseISO } from "date-fns";

import { formatDateDisplay } from "../utils/formatDateDisplay";

const ThemedDatePicker = ({ field, value, onValueChange, style }) => {
  const { theme, scheme } = useTheme();
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  return (
    <>
      <View style={styles.fieldGroup}>
        <ThemedText numberOfLines={1} style={styles.fieldLabel}>
          {field.label}
        </ThemedText>
        <Spacer height={spacing.xs} />
        <Pressable
          onPress={() => setDatePickerOpen(true)}
          style={[
            styles.dateInput,
            {
              backgroundColor: theme.inputBackground,
              borderColor: theme.inputBorder,
            },
          ]}
        >
          <ThemedText>{formatDateDisplay(value)}</ThemedText>
        </Pressable>
      </View>

      <Modal
        visible={datePickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDatePickerOpen(false)}
      >
        <View style={styles.modalBackground}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setDatePickerOpen(false)}
          />
          <View
            style={[styles.modalCard, { backgroundColor: theme.uiBackground }]}
          >
            <DateTimePicker
              themeVariant={scheme}
              display="inline"
              value={value ? parseISO(value) : new Date()}
              mode="date"
              onChange={(event, selectedDate) => {
                if (event.type === "dismissed") return setDatePickerOpen(false);
                if (!selectedDate) {
                  setDatePickerOpen(false);
                  return;
                }
                onValueChange(format(selectedDate, "yyyy-MM-dd"));
                setDatePickerOpen(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ThemedDatePicker;

const styles = StyleSheet.create({
  fieldGroup: {
    flex: 1,
    paddingTop: spacing.lg,
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    opacity: 0.8,
  },
  modalCard: {
    width: "100%",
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
  dateInput: {
    padding: spacing.lg,
    borderWidth: border.width,
    borderRadius: radius.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
});
