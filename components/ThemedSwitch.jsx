import React from "react";
import { Switch } from "react-native";
import { useTheme } from "../hooks/useTheme";

const ThemedSwitch = ({ value, onValueChange, style, ...props }) => {
  const { theme } = useTheme();

  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: theme.iconColor, true: theme.iconColorFocused }}
      thumbColor={theme.uiBackground}
      ios_backgroundColor={theme.iconColor}
      style={style}
      {...props}
    />
  );
};

export default ThemedSwitch;
