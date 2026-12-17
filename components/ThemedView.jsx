import { View, TouchableWithoutFeedback, Keyboard } from "react-native";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../hooks/useTheme";

const ThemedView = ({ style, safe = false, ...props }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const safeAreaPadding = safe
    ? {
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }
    : null;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View
        style={[{ backgroundColor: theme.background }, safeAreaPadding, style]}
        {...props}
      />
    </TouchableWithoutFeedback>
  );
};

export default ThemedView;
