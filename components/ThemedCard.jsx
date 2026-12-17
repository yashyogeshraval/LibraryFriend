import { StyleSheet, View } from "react-native";
import { spacing, radius, border } from "../constants/tokens";
import { useTheme } from "../hooks/useTheme";

const ThemedCard = ({ style, ...props }) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.uiBackground,
          borderColor: theme.inputBorder,
        },
        styles.card,
        style,
      ]}
      {...props}
    />
  );
};

export default ThemedCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: border.width,
    padding: spacing.lg,
  },
});
