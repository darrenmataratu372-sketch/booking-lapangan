import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";
import { darkColors, lightColors, Palette } from "../palette";

export type ModeTema = "sistem" | "terang" | "gelap";
const KUNCI = "mode_tema";

type Nilai = {
  colors: Palette;
  isDark: boolean;
  mode: ModeTema;
  setMode: (m: ModeTema) => void;
};

const ThemeContext = createContext<Nilai | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const sistem = useColorScheme();
  const [mode, setModeState] = useState<ModeTema>("sistem");
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const simpan = await SecureStore.getItemAsync(KUNCI);
        if (simpan === "sistem" || simpan === "terang" || simpan === "gelap") {
          setModeState(simpan);
        }
      } catch {
        // abaikan, pakai default
      } finally {
        setSiap(true);
      }
    })();
  }, []);

  const setMode = useCallback((m: ModeTema) => {
    setModeState(m);
    SecureStore.setItemAsync(KUNCI, m).catch(() => {});
  }, []);

  const isDark = mode === "gelap" || (mode === "sistem" && sistem === "dark");

  const nilai = useMemo<Nilai>(
    () => ({
      colors: isDark ? darkColors : lightColors,
      isDark,
      mode,
      setMode,
    }),
    [isDark, mode, setMode],
  );

  if (!siap) return null;
  return (
    <ThemeContext.Provider value={nilai}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): Nilai {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme harus dipakai di dalam ThemeProvider");
  return ctx;
}
