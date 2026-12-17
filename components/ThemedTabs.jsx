import React from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "../hooks/useTheme";
import ThemedText from "./ThemedText";
import {
  spacing,
  radius,
  border,
  fontSize,
  fontWeight,
  touchTarget,
} from "../constants/tokens";

const ThemedTabs = ({ items = [], activeId, onSelectTab }) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          backgroundColor: theme.uiBackground,
          borderBottomColor: theme.inputBorder,
        },
      ]}
    >
      <FlatList
        data={items}
        horizontal
        style={{ marginBottom: -border.width }}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listPadding}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isActive = item.id === activeId;
          const tabLabel = item.title || item.label || "Untitled";

          return (
            <Pressable
              onPress={() => onSelectTab(item.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={[
                styles.tab,
                {
                  borderTopColor: theme.inputBorder,
                  borderRightColor: theme.inputBorder,
                  borderLeftColor: theme.inputBorder,
                  borderTopWidth: border.width,
                  borderRightWidth: border.width,
                  borderLeftWidth: border.width,
                },
                isActive && { backgroundColor: theme.background },
              ]}
            >
              <ThemedText
                numberOfLines={1}
                style={[
                  styles.tabText,
                  {
                    color: isActive ? theme.title : theme.iconColor,
                    fontWeight: isActive
                      ? fontWeight.medium
                      : fontWeight.regular,
                  },
                ]}
              >
                {tabLabel}
              </ThemedText>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

export default ThemedTabs;

const styles = StyleSheet.create({
  tabBarContainer: {
    borderBottomWidth: border.width,
    paddingTop: spacing.sm,
  },
  listPadding: {
    paddingHorizontal: spacing.sm,
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  tab: {
    height: touchTarget.tall,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    minWidth: 120,
    maxWidth: 180,
  },
  tabText: {
    flexShrink: 1,
    fontSize: fontSize.sm,
  },
});
