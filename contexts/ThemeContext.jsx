import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import { colors } from "../constants/colors";

export const ThemeContext = createContext();

const THEME_KEY = "LibraryFriend:theme";

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();

  const [themeMode, setThemeMode] = useState("system");

  const scheme = themeMode === "system" ? (systemScheme ?? "light") : themeMode;
  const theme = colors[scheme];

  const findCurrentTheme = async () => {
    const chosenTheme = await AsyncStorage.getItem(THEME_KEY);
    if (chosenTheme) {
      setThemeMode(chosenTheme);
    }
  };

  useEffect(() => {
    findCurrentTheme();
  }, []);

  const changeTheme = async (value) => {
    try {
      if (value === themeMode) {
        return;
      } else {
        setThemeMode(value);
        await AsyncStorage.setItem(THEME_KEY, value);
      }
    } catch (error) {
      console.error("Error changing theme:", error);
    }
  };

  return (
    <ThemeContext.Provider value={{ themeMode, changeTheme, theme, scheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
