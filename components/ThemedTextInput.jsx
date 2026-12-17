import { TextInput } from "react-native";
import React from "react";
import { spacing, radius, border, fontSize } from "../constants/tokens";
import { useTheme } from "../hooks/useTheme";

const ThemedTextInput = ({ style, ...props }) => {
  const { theme } = useTheme();

  return (
    <TextInput
      placeholderTextColor={theme.iconColor}
      style={[
        {
          backgroundColor: theme.inputBackground,
          borderWidth: border.width,
          borderColor: theme.inputBorder,
          color: theme.text,
          padding: spacing.lg,
          borderRadius: radius.sm,
          fontSize: fontSize.md,
        },
        style,
      ]}
      {...props}
    />
  );
};

export default ThemedTextInput;
