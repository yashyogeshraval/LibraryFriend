import { Tabs } from "expo-router";
import { Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing, fontSize } from "../../constants/tokens";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import UserOnly from "../../components/auth/UserOnly";
import { useTheme } from "../../hooks/useTheme";

const DashboardLayout = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <UserOnly>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            backgroundColor: theme.navBackground,
            borderTopColor: theme.inputBorder,
            paddingTop: spacing.sm,
            height: 60 + insets.bottom,
          },
          tabBarLabelStyle: {
            fontSize: fontSize.xs,
          },
          tabBarActiveTintColor: theme.primary,
          tabBarInactiveTintColor: theme.iconColor,
        }}
      >
        <Tabs.Screen
          name="booklists"
          options={{
            title: "Booklists",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons
                size={24}
                name="bookshelf"
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="add"
          options={{
            title: "Add Books",
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons
                size={24}
                name={focused ? "book-plus" : "book-plus-outline"}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="chat"
          options={{
            title: "Libie",
            tabBarIcon: ({ color, focused }) => (
              <Image
                source={
                  focused
                    ? require("../../assets/libie-filled.png")
                    : require("../../assets/libie-outline.png")
                }
                style={{ width: 24, height: 24, tintColor: color }}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons
                size={24}
                name={focused ? "account-cog" : "account-cog-outline"}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </UserOnly>
  );
};

export default DashboardLayout;
