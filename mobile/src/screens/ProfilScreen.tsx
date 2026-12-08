import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { ModeTema, useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { radius, space, type } from "../theme";

const PILIHAN_TEMA: { nilai: ModeTema; label: string }[] = [
  { nilai: "sistem", label: "Ikuti sistem" },
  { nilai: "terang", label: "Terang" },
  { nilai: "gelap", label: "Gelap" },
];

export default function ProfilScreen() {
  const { user, logout } = useAuth();
  const { colors, isDark, mode, setMode } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);

  const inisial = user?.nama?.trim().charAt(0).toUpperCase() || "?";
  const peran = user?.role === "pemilik" ? "Pemilik" : "Pengguna";

  return (
    <View style={styles.container}>
      <View style={styles.kepala}>
        <View style={styles.avatar}>
          <Text style={styles.inisial}>{inisial}</Text>
        </View>
        <Text style={styles.nama}>{user?.nama}</Text>
        <View style={styles.peran}>
          <Text style={styles.peranTeks}>{peran}</Text>
        </View>
      </View>

      <View style={styles.kartu}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.nilai}>{user?.email}</Text>
      </View>

      <View style={[styles.kartu, styles.kartuTema]}>
        <Text style={styles.label}>Tema</Text>
        <View style={styles.segmen}>
          {PILIHAN_TEMA.map((p) => {
            const aktif = mode === p.nilai;
            return (
              <Pressable
                key={p.nilai}
                onPress={() => setMode(p.nilai)}
                style={[styles.segmenItem, aktif && styles.segmenAktif]}
                accessibilityRole="button"
                accessibilityState={{ selected: aktif }}
              >
                <Text
                  style={[styles.segmenTeks, aktif && styles.segmenTeksAktif]}
                >
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        onPress={logout}
        style={({ pressed }) => [styles.keluar, pressed && styles.keluarTekan]}
      >
        <Text style={styles.keluarTeks}>Keluar</Text>
      </Pressable>
    </View>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: space.xl, backgroundColor: colors.bg },
    kepala: { alignItems: "center", marginBottom: space.xl },
    avatar: {
      width: 76,
      height: 76,
      borderRadius: 38,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: space.lg,
    },
    inisial: { fontSize: 32, fontWeight: "700", color: colors.onPrimary },
    nama: { ...type.title, fontSize: 24, color: colors.ink },
    peran: {
      marginTop: space.sm,
      backgroundColor: colors.primarySoft,
      borderRadius: radius.pill,
      paddingHorizontal: space.md,
      paddingVertical: 4,
    },
    peranTeks: {
      fontSize: 12,
      fontWeight: "700",
      color: isDark ? colors.success : colors.primary,
    },
    kartu: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      padding: space.lg,
    },
    kartuTema: { marginTop: space.md },
    label: {
      ...type.label,
      color: colors.inkSoft,
      textTransform: "uppercase",
      marginBottom: space.xs,
    },
    nilai: { ...type.body, color: colors.ink },
    segmen: {
      flexDirection: "row",
      backgroundColor: colors.bg,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 3,
      marginTop: space.sm,
    },
    segmenItem: {
      flex: 1,
      height: 40,
      borderRadius: radius.sm,
      alignItems: "center",
      justifyContent: "center",
    },
    segmenAktif: { backgroundColor: colors.primary },
    segmenTeks: { ...type.caption, fontWeight: "600", color: colors.inkSoft },
    segmenTeksAktif: { color: colors.onPrimary },
    keluar: {
      height: 52,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.danger,
      alignItems: "center",
      justifyContent: "center",
      marginTop: space.xl,
    },
    keluarTekan: { backgroundColor: colors.dangerSoft },
    keluarTeks: { ...type.body, fontWeight: "600", color: colors.danger },
  });
