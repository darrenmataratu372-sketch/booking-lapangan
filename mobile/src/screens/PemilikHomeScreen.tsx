import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { AppStackParamList } from "../navigation/types";
import { radius, space, type } from "../theme";

type Props = NativeStackScreenProps<AppStackParamList, "PemilikHome">;
type Gaya = ReturnType<typeof buatStyles>;

type MenuProps = {
  judul: string;
  ket: string;
  onPress: () => void;
  styles: Gaya;
  utama?: boolean;
};

function MenuKartu({ judul, ket, onPress, styles, utama = false }: MenuProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menu,
        utama ? styles.menuUtama : styles.menuBiasa,
        pressed && styles.menuTekan,
      ]}
    >
      <View style={styles.menuTeks}>
        <Text style={[styles.menuJudul, utama && styles.terang]}>{judul}</Text>
        <Text style={[styles.menuKet, utama && styles.terangRedup]}>{ket}</Text>
      </View>
      <Text style={[styles.panah, utama && styles.terang]}>›</Text>
    </Pressable>
  );
}

export default function PemilikHomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);

  return (
    <View style={styles.container}>
      <Text style={styles.penanda}>Beranda pemilik</Text>
      <Text style={styles.sapaan}>Halo, {user?.nama}</Text>
      <Text style={styles.sub}>Kelola lapangan dan booking masuk</Text>

      <MenuKartu
        utama
        styles={styles}
        judul="Booking Masuk"
        ket="Setujui atau tolak booking dari pengguna"
        onPress={() => navigation.navigate("BookingMasuk")}
      />
      <MenuKartu
        styles={styles}
        judul="Kelola Lapangan"
        ket="Lihat, tambah, ubah, dan hapus lapangan"
        onPress={() => navigation.navigate("KelolaLapangan")}
      />
    </View>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) => {
  const aksen = isDark ? colors.success : colors.primary;
  return StyleSheet.create({
    container: { flex: 1, padding: space.xl, backgroundColor: colors.bg },
    penanda: {
      ...type.label,
      color: aksen,
      textTransform: "uppercase",
      marginBottom: space.sm,
    },
    sapaan: { ...type.display, color: colors.ink },
    sub: {
      ...type.body,
      color: colors.inkSoft,
      marginTop: space.xs,
      marginBottom: space.xl,
    },
    menu: {
      flexDirection: "row",
      alignItems: "center",
      padding: space.xl,
      borderRadius: radius.lg,
      marginBottom: space.md,
    },
    menuUtama: { backgroundColor: colors.primary },
    menuBiasa: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
    },
    menuTekan: { opacity: 0.9 },
    menuTeks: { flex: 1 },
    menuJudul: { ...type.title, color: colors.ink },
    menuKet: {
      ...type.body,
      color: colors.inkSoft,
      marginTop: space.xs,
      lineHeight: 21,
    },
    panah: { fontSize: 30, color: aksen, marginLeft: space.md },
    terang: { color: colors.onPrimary },
    terangRedup: { color: "rgba(248, 246, 240, 0.78)" },
  });
};
