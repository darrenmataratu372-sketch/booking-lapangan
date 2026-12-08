import { StyleSheet, Text, View } from "react-native";
import { StatusBooking } from "../types";
import { useTheme } from "../context/ThemeContext";
import { radius } from "../theme";

export default function StatusBadge({ status }: { status: StatusBooking }) {
  const { colors, isDark } = useTheme();

  const GAYA: Record<
    StatusBooking,
    { latar: string; teks: string; label: string }
  > = {
    menunggu: {
      latar: colors.warningSoft,
      teks: colors.warning,
      label: "Menunggu",
    },
    disetujui: {
      latar: colors.successSoft,
      teks: colors.success,
      label: "Disetujui",
    },
    ditolak: {
      latar: colors.dangerSoft,
      teks: colors.danger,
      label: "Ditolak",
    },
    dibatalkan: {
      latar: isDark ? colors.line : "#ECE8DD",
      teks: colors.inkSoft,
      label: "Dibatalkan",
    },
  };

  const g = GAYA[status];
  return (
    <View style={[styles.badge, { backgroundColor: g.latar }]}>
      <View style={[styles.titik, { backgroundColor: g.teks }]} />
      <Text style={[styles.teks, { color: g.teks }]}>{g.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  titik: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  teks: { fontSize: 12, fontWeight: "600" },
});
