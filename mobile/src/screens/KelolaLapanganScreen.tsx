import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/client";
import { Lapangan } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah } from "../utils/format";

type Props = NativeStackScreenProps<AppStackParamList, "KelolaLapangan">;

export default function KelolaLapanganScreen({ navigation }: Props) {
  const [data, setData] = useState<Lapangan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await api.get("/lapangan"); // pemilik melihat semua, termasuk yang nonaktif
      setData(res.data.data);
    } catch (err) {
      Alert.alert("Gagal memuat lapangan", getErrorMessage(err));
    }
  }, []);

  // Muat ulang setiap layar ini kembali tampil (setelah tambah atau ubah)
  useFocusEffect(
    useCallback(() => {
      muat().finally(() => setLoading(false));
    }, [muat]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await muat();
    setRefreshing(false);
  };

  const hapus = (l: Lapangan) => {
    Alert.alert(
      "Hapus lapangan",
      `Hapus "${l.nama}"? Tindakan ini tidak bisa dibatalkan.`,
      [
        { text: "Tidak", style: "cancel" },
        {
          text: "Ya, hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/lapangan/${l.id}`);
              await muat();
            } catch (err) {
              Alert.alert("Gagal menghapus", getErrorMessage(err));
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" />
        <Text style={styles.info}>Menghubungkan ke server...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ListEmptyComponent={
        <Text style={styles.kosong}>
          Belum ada lapangan. Tekan Tambah di kanan atas.
        </Text>
      }
      renderItem={({ item }) => (
        <View style={styles.kartu}>
          <View style={styles.baris}>
            {item.foto_url ? (
              <Image source={{ uri: item.foto_url }} style={styles.foto} />
            ) : (
              <View style={[styles.foto, styles.fotoKosong]}>
                <Text style={styles.fotoKosongTeks}>No foto</Text>
              </View>
            )}
            <View style={styles.isi}>
              <Text style={styles.nama}>{item.nama}</Text>
              <Text style={styles.jenis}>{item.jenis}</Text>
              <Text style={styles.harga}>
                {rupiah(item.harga_per_jam)} / jam
              </Text>
              <View
                style={[
                  styles.badge,
                  item.aktif ? styles.badgeAktif : styles.badgeMati,
                ]}
              >
                <Text style={styles.badgeTeks}>
                  {item.aktif ? "Aktif" : "Nonaktif"}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.aksi}>
            <Pressable
              style={[styles.aksiTombol, styles.biru]}
              onPress={() =>
                navigation.navigate("FormLapangan", { lapangan: item })
              }
            >
              <Text style={styles.aksiTeks}>Ubah</Text>
            </Pressable>
            <Pressable
              style={[styles.aksiTombol, styles.merah]}
              onPress={() => hapus(item)}
            >
              <Text style={styles.aksiTeks}>Hapus</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  tengah: { flex: 1, alignItems: "center", justifyContent: "center" },
  info: { marginTop: 8, color: "#666" },
  list: { padding: 16 },
  kosong: { textAlign: "center", color: "#666", marginTop: 40 },
  kartu: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  baris: { flexDirection: "row" },
  foto: { width: 90, height: 90, borderRadius: 8 },
  fotoKosong: {
    backgroundColor: "#e0e0e0",
    alignItems: "center",
    justifyContent: "center",
  },
  fotoKosongTeks: { color: "#666", fontSize: 12 },
  isi: { flex: 1, marginLeft: 12 },
  nama: { fontSize: 17, fontWeight: "bold" },
  jenis: { color: "#666" },
  harga: { color: "#1e88e5", fontWeight: "600", marginTop: 2 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 6,
  },
  badgeAktif: { backgroundColor: "#2e7d32" },
  badgeMati: { backgroundColor: "#757575" },
  badgeTeks: { color: "#fff", fontSize: 12, fontWeight: "600" },
  aksi: { flexDirection: "row", gap: 10, marginTop: 12 },
  aksiTombol: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8 },
  aksiTeks: { color: "#fff", fontWeight: "600" },
  biru: { backgroundColor: "#1e88e5" },
  merah: { backgroundColor: "#e53935" },
});
