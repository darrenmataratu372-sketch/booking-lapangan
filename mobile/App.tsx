import { useMemo } from "react";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "./src/context/AuthContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import RootNavigator from "./src/navigation/RootNavigator";

function Isi() {
  const { colors, isDark } = useTheme();

  // Tema untuk React Navigation supaya tidak ada kilatan putih saat pindah layar
  const temaNavigasi = useMemo(() => {
    const dasar = isDark ? DarkTheme : DefaultTheme;
    return {
      ...dasar,
      colors: {
        ...dasar.colors,
        background: colors.bg,
        card: colors.bg,
        text: colors.ink,
        border: colors.line,
        primary: isDark ? colors.success : colors.primary,
      },
    };
  }, [colors, isDark]);

  return (
    <>
      <NavigationContainer theme={temaNavigasi}>
        <RootNavigator />
      </NavigationContainer>
      <StatusBar style={isDark ? "light" : "dark"} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Isi />
      </AuthProvider>
    </ThemeProvider>
  );
}
