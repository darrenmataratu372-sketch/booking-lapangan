import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { AppStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<AppStackParamList, "PemilikHome">;

export default function PemilikHomeScreen({ navigation }: Props) {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.sapaan}>Halo, {user?.nama}</Text>
      <Text style={styles.sub}>Kelola lapangan dan booking masuk</Text>

      <Pressable
        style={styles.menu}
        onPress={() => navigation.navigate("KelolaLapangan")}
      >
        <Text style={styles.menuJudul}>Kelola Lapangan</Text>
        <Text style={styles.menuKet}>
          Lihat, tambah, ubah, dan hapus lapangan
        </Text>
      </Pressable>

      <Pressable
        style={styles.menu}
        onPress={() => navigation.navigate("BookingMasuk")}
      >
        <Text style={styles.menuJudul}>Booking Masuk</Text>
        <Text style={styles.menuKet}>
          Setujui atau tolak booking dari pengguna
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f5f5" },
  sapaan: { fontSize: 24, fontWeight: "bold" },
  sub: { color: "#666", marginBottom: 20, marginTop: 4 },
  menu: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  menuJudul: { fontSize: 18, fontWeight: "bold", color: "#1565c0" },
  menuKet: { color: "#666", marginTop: 4 },
});
