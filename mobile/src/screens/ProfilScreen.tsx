import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { colors, radius, space, type } from "../theme";

export default function ProfilScreen() {
  const { user, logout } = useAuth();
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

      <Pressable
        onPress={logout}
        style={({ pressed }) => [styles.keluar, pressed && styles.keluarTekan]}
      >
        <Text style={styles.keluarTeks}>Keluar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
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
  peranTeks: { fontSize: 12, fontWeight: "700", color: colors.primary },
  kartu: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
  },
  label: {
    ...type.label,
    color: colors.inkSoft,
    textTransform: "uppercase",
    marginBottom: space.xs,
  },
  nilai: { ...type.body, color: colors.ink },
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
