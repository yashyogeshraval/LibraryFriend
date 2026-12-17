import { View, StyleSheet } from "react-native";
import {
  spacing,
  fontSize,
  fontWeight,
  touchTarget,
} from "../constants/tokens";
import { useTheme } from "../hooks/useTheme";

import ThemedText from "./ThemedText";
import ThemedTextInput from "./ThemedTextInput";
import ThemedSwitch from "./ThemedSwitch";
import ThemedCheckbox from "./ThemedCheckbox";
import ThemedOptionPicker from "./ThemedOptionPicker";
import ThemedDatePicker from "./ThemedDatePicker";
import Spacer from "./Spacer";

const KEYBOARD_TYPES = {
  number: "numeric",
  phone: "phone-pad",
  email: "email-address",
};

const SchemaField = ({ field, value, onChange, unitValue, readOnly }) => {
  const { theme } = useTheme();

  const isReadOnly = readOnly || field.readOnly;

  if (field.type === "autodate") return null;

  if (field.type === "date") {
    return (
      <ThemedDatePicker
        field={field}
        value={value}
        onValueChange={(val) => onChange(field.key, val)}
      />
    );
  }

  if (field.type === "toggle") {
    return (
      <View style={styles.toggleCard}>
        <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
        <ThemedSwitch
          value={Boolean(value)}
          onValueChange={(val) => onChange(field.key, val)}
        />
      </View>
    );
  }

  if (field.type === "dropdown") {
    return (
      <View style={styles.fieldGroup}>
        <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
        <Spacer height={spacing.xs} />

        <ThemedOptionPicker
          options={field.options}
          selectedValue={value}
          onValueChange={(val) => onChange(field.key, val)}
          placeholder={"--select--"}
          style={styles.fullwidthpicker}
        />
        <Spacer height={spacing.sm} />
      </View>
    );
  }

  if (field.type === "multiselect") {
    const selected = Array.isArray(value) ? value : [];

    return (
      <>
        <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
        {field.options?.map((opt) => {
          return (
            <ThemedCheckbox
              key={opt}
              label={opt}
              isChecked={selected.includes(opt)}
              onValueChange={() => {
                const next = selected.includes(opt)
                  ? selected.filter((i) => i !== opt)
                  : [...selected, opt];
                onChange(field.key, next);
              }}
            />
          );
        })}
      </>
    );
  }

  if (field.type === "number_with_unit") {
    const activeUnitKey = `${field.key}_unit`;

    return (
      <View style={styles.fieldGroup}>
        <ThemedText numberOfLines={1} style={styles.fieldLabel}>
          {field.label}
        </ThemedText>
        <Spacer height={spacing.xs} />
        <View style={styles.compactUnitInputWrapper}>
          {field.columns ? (
            field.columns.map((colKey, index) => {
              const isFirst = index === 0;
              return (
                <View style={{ flex: 1 }} key={colKey}>
                  <ThemedText
                    numberOfLines={1}
                    style={[styles.fieldLabel, { color: theme.primary }]}
                  >
                    {field.columnLabels?.[index] || ""}
                  </ThemedText>
                  <ThemedTextInput
                    value={String(value?.[index] ?? "")}
                    onChangeText={(val) => onChange(colKey, val)}
                    placeholder="0.00"
                    keyboardType="numeric"
                    editable={!isReadOnly}
                    style={[
                      styles.innerNumberInput,
                      !isFirst && styles.columnDockedInput,
                      isReadOnly && {
                        backgroundColor: theme.disabledBackground,
                      },
                      isFirst && styles.dockedInput,
                    ]}
                  />
                </View>
              );
            })
          ) : (
            <ThemedTextInput
              value={String(value ?? "")}
              onChangeText={(val) => onChange(field.key, val)}
              placeholder="0.00"
              keyboardType="numeric"
              editable={!isReadOnly}
              style={[
                styles.innerNumberInput,
                styles.dockedInput,
                isReadOnly && { backgroundColor: theme.disabledBackground },
              ]}
            />
          )}
          <ThemedOptionPicker
            options={field.units}
            selectedValue={unitValue}
            onValueChange={(val) => onChange(activeUnitKey, val)}
            style={styles.unitpicker}
          />
        </View>
        <Spacer height={spacing.sm} />
      </View>
    );
  }

  return (
    <View style={styles.fieldGroup}>
      <ThemedText numberOfLines={1} style={styles.fieldLabel}>
        {field.label}
      </ThemedText>
      <Spacer height={spacing.xs} />
      <ThemedTextInput
        value={String(value ?? "")}
        onChangeText={(val) => onChange(field.key, val)}
        placeholder={field.placeholder || "Enter value..."}
        keyboardType={KEYBOARD_TYPES[field.type] || "default"}
        autoCapitalize={field.type === "email" ? "none" : "sentences"}
        autoCorrect={field.type !== "email"}
        editable={!isReadOnly}
        style={[isReadOnly && { backgroundColor: theme.disabledBackground }]}
      />
      <Spacer height={spacing.sm} />
    </View>
  );
};

export default SchemaField;

const styles = StyleSheet.create({
  unitpicker: {
    width: 100,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderLeftWidth: 0,
    height: touchTarget.tall,
  },
  fullwidthpicker: {
    flex: 1,
  },
  fieldGroup: {
    flex: 1,
    paddingTop: spacing.lg,
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    opacity: 0.8,
  },
  compactUnitInputWrapper: {
    flexDirection: "row",
    position: "relative",
    justifyContent: "center",
    alignItems: "flex-end",
  },
  innerNumberInput: {
    flex: 1,
    height: touchTarget.tall,
  },
  dockedInput: {
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  columnDockedInput: {
    borderRadius: 0,
    borderLeftWidth: 0,
  },
  toggleCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
});
