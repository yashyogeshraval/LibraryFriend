import { Pressable, StyleSheet } from "react-native";
import { spacing, radius, border } from "../constants/tokens";
import { useTheme } from "../hooks/useTheme";

function ThemedButton({ style, variant = "primary", ...props }) {
  const { theme } = useTheme();

  const variants = {
    primary: { backgroundColor: theme.primary },
    secondary: {
      backgroundColor: "transparent",
      borderWidth: border.width,
      borderColor: theme.inputBorder,
    },
    destructive: { backgroundColor: theme.warning },
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.btn,
        variants[variant],
        pressed && styles.pressed,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  btn: {
    padding: spacing.lg,
    borderRadius: radius.sm,
    alignItems: "center",
  },
  pressed: {
    opacity: 0.5,
  },
});

export default ThemedButton;
