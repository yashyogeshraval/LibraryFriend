import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ThemedCard from "./ThemedCard";
import ThemedText from "./ThemedText";
import { useTheme } from "../hooks/useTheme";
import {
  spacing,
  border,
  fontSize,
  fontWeight,
  touchTarget,
} from "../constants/tokens";

import Animated, { SlideInUp, LinearTransition } from "react-native-reanimated";

const ThemedAccordion = ({
  title,
  subtitle,
  meta,
  children,
  defaultOpen = false,
  iconForOpen = "chevron-down",
  iconForClose = "chevron-up",
  textForOpen = "Edit",
  textForClose = "Done",
  style,
}) => {
  const { theme } = useTheme();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Animated.View
      style={style}
      layout={LinearTransition.springify().duration(300)}
    >
      <ThemedCard style={styles.innerCard}>
        <Pressable
          onPress={() => setOpen((prev) => !prev)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={[styles.header, { backgroundColor: theme.uiBackground }]}
        >
          <View style={styles.headerText}>
            <ThemedText style={styles.title}>{title}</ThemedText>
            {subtitle ? (
              <ThemedText style={[styles.subtitle, { color: theme.iconColor }]}>
                {subtitle}
              </ThemedText>
            ) : null}
            {meta ? (
              <ThemedText style={[styles.subtitle, { color: theme.iconColor }]}>
                {meta}
              </ThemedText>
            ) : null}
          </View>

          <View style={styles.action}>
            <ThemedText style={[styles.actionText, { color: theme.primary }]}>
              {open ? textForClose : textForOpen}
            </ThemedText>
            <MaterialCommunityIcons
              name={open ? iconForClose : iconForOpen}
              size={24}
              color={theme.primary}
            />
          </View>
        </Pressable>

        {open && (
          <>
            <View
              style={[
                {
                  borderTopColor: theme.inputBorder,
                  borderTopWidth: border.width,
                  marginTop: spacing.md,
                },
              ]}
            />

            <View style={{ overflow: "hidden" }}>
              <Animated.View entering={SlideInUp.duration(300).springify()}>
                {children}
              </Animated.View>
            </View>
          </>
        )}
      </ThemedCard>
    </Animated.View>
  );
};

export default ThemedAccordion;

const styles = StyleSheet.create({
  innerCard: {
    overflow: "hidden",
  },
  header: {
    zIndex: 1,
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
    marginTop: -spacing.lg,
    paddingTop: spacing.lg + spacing.xs,
    paddingBottom: spacing.xs,
    minHeight: touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  subtitle: {
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },

  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  actionText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
});
