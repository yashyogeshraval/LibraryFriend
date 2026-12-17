import React from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ThemedText from "./ThemedText";
import {
  spacing,
  radius,
  border,
  fontSize,
  fontWeight,
  touchTarget,
} from "../constants/tokens";

import Animated, {
  SlideInLeft,
  SlideOutLeft,
  LinearTransition,
} from "react-native-reanimated";
import { useTheme } from "../hooks/useTheme";

const DynamicTabs = ({
  items = [],
  activeId,
  onSelectTab,
  onAddTab,
  onCloseTab,
  allowCloseLast = false,
}) => {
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
          const showClose = allowCloseLast || items.length > 1;

          return (
            <Animated.View
              entering={SlideInLeft.springify().duration(300)}
              exiting={SlideOutLeft.springify().duration(300)}
              layout={LinearTransition.springify().duration(200)}
            >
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

                {showClose && onCloseTab && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Close ${tabLabel}`}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    onPress={(touchEvent) => {
                      touchEvent.stopPropagation();
                      onCloseTab(item.id);
                    }}
                    style={styles.closeBtn}
                  >
                    <MaterialCommunityIcons
                      name="close"
                      size={16}
                      color={isActive ? theme.title : theme.iconColor}
                    />
                  </Pressable>
                )}
              </Pressable>
            </Animated.View>
          );
        }}
        ListFooterComponent={
          onAddTab ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add new tab"
              onPress={onAddTab}
              style={[
                styles.addTabBtn,
                { backgroundColor: theme.primaryMuted },
              ]}
            >
              <MaterialCommunityIcons
                name="plus"
                size={22}
                color={theme.primary}
              />
            </Pressable>
          ) : null
        }
      />
    </View>
  );
};

export default DynamicTabs;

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
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
    minWidth: 120,
    maxWidth: 180,
  },
  tabText: {
    flexShrink: 1,
    fontSize: fontSize.sm,
  },
  closeBtn: {
    marginLeft: spacing.sm,
  },
  addTabBtn: {
    width: touchTarget.min,
    height: touchTarget.min,
    borderRadius: radius.pill,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm + border.width,
  },
});
