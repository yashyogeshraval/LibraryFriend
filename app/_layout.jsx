import React, { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { UserProvider } from "../contexts/UserContext";
import { BooklistsProvider } from "../contexts/BooklistsContext";
import { ReadingProvider } from "../contexts/ReadingContext";
import { ChatProvider } from "../contexts/ChatContext";
import { useUser } from "../hooks/useUser";
import { ActionSheetProvider } from "@expo/react-native-action-sheet";
import { ThemeProvider } from "../contexts/ThemeContext";
import { useTheme } from "../hooks/useTheme";

function InitialLayout() {
  const { user, authChecked } = useUser();
  const segments = useSegments();
  const router = useRouter();
  const { theme, scheme } = useTheme();

  useEffect(() => {
    if (!authChecked) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/booklists");
    }
  }, [user, authChecked, segments]);

  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.navBackground },
          headerTintColor: theme.title,
        }}
      >
        <Stack.Screen name="index" options={{ title: "LibraryFriend" }} />
        <Stack.Screen
          name="(auth)"
          options={{ headerShown: false, animation: "none" }}
        />
        <Stack.Screen
          name="(dashboard)"
          options={{ headerShown: false, animation: "none" }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ActionSheetProvider>
        <UserProvider>
          <BooklistsProvider>
            <ReadingProvider>
              <ChatProvider>
                <InitialLayout />
              </ChatProvider>
            </ReadingProvider>
          </BooklistsProvider>
        </UserProvider>
      </ActionSheetProvider>
    </ThemeProvider>
  );
}
