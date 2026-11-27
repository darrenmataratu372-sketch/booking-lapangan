import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/client";
import { Booking, StatusBooking } from "../types";
import { getErrorMessage } from "../utils/error";
import { rupiah, tampilTanggal } from "../utils/format";

type Filter = StatusBooking | "semua";

const FILTER: Filter[] = [
  "menunggu",
  "disetujui",
  "ditolak",
  "dibatalkan",
  "semua",
];

const WARNA: Record<StatusBooking, string> = {
  menunggu: "#f9a825",
  disetujui: "#2e7d32",
  ditolak: "#c62828",
  dibatalkan: "#757575",
};

export default function BookingMasukScreen() {
  const [filter, setFilter] = useState<Filter>("menunggu");
  const [data, setData] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async (f: Filter) => {
    try {
      const res = await api.get("/booking", {
        params: f === "semua" ? {} : { status: f },
      });
      setData(res.data.data);
    } catch (err) {
      Alert.alert("Gagal memuat booking", getErrorMessage(err));
    }
  }, []);

  // Jalan saat layar tampil dan setiap filter berganti
  useFocusEffect(
    useCallback(() => {
      muat(filter).finally(() => setLoading(false));
    }, [muat, filter]),
  );

  const onPilihFilter = (f: Filter) => {
    if (f === filter) return;
    setLoading(true);
    setFilter(f);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await muat(filter);
    setRefreshing(false);
  };

  const proses = (b: Booking, status: "disetujui" | "ditolak") => {
    const kata = status === "disetujui" ? "Setujui" : "Tolak";
    Alert.alert(
      `${kata} booking`,
      `${kata} booking ${b.pemesan_nama} untuk ${b.lapangan_nama} pada ${tampilTanggal(b.tanggal)} jam ${b.jam_mulai} - ${b.jam_selesai}?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: `Ya, ${kata.toLowerCase()}`,
          onPress: async () => {
            try {
              await api.patch(`/booking/${b.id}/status`, { status });
              await muat(filter);
            } catch (err) {
              Alert.alert("Gagal memproses", getErrorMessage(err));
              await muat(filter);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterWrap}
        >
          {FILTER.map((f) => (
            <Pressable
              key={f}
              style={[styles.chip, filter === f && styles.chipAktif]}
              onPress={() => onPilihFilter(f)}
            >
              <Text style={[styles.chipTeks, filter === f && styles.teksPutih]}>
                {f === "semua"
                  ? "Semua"
                  : f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.tengah}>
          <ActivityIndicator size="large" />
          <Text style={styles.info}>Menghubungkan ke server...</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <Text style={styles.kosong}>
              Tidak ada booking pada kategori ini
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.kartu}>
              <View style={styles.baris}>
                <Text style={styles.nama}>{item.lapangan_nama}</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: WARNA[item.status] },
                  ]}
                >
                  <Text style={styles.badgeTeks}>{item.status}</Text>
                </View>
              </View>
              <Text style={styles.pemesan}>
                {item.pemesan_nama} ({item.pemesan_email})
              </Text>
              <Text style={styles.teks}>{tampilTanggal(item.tanggal)}</Text>
              <Text style={styles.teks}>
                {item.jam_mulai} - {item.jam_selesai}
              </Text>
              <Text style={styles.total}>{rupiah(item.total_harga)}</Text>
              {!!item.catatan && (
                <Text style={styles.catatan}>Catatan: {item.catatan}</Text>
              )}

              {item.status === "menunggu" && (
                <View style={styles.aksi}>
                  <Pressable
                    style={[styles.aksiTombol, styles.hijau]}
                    onPress={() => proses(item, "disetujui")}
                  >
                    <Text style={styles.aksiTeks}>Setujui</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.aksiTombol, styles.merah]}
                    onPress={() => proses(item, "ditolak")}
                  >
                    <Text style={styles.aksiTeks}>Tolak</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  filterWrap: { padding: 12, gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1e88e5",
    backgroundColor: "#fff",
  },
  chipAktif: { backgroundColor: "#1e88e5" },
  chipTeks: { color: "#1e88e5", fontWeight: "600" },
  teksPutih: { color: "#fff" },
  tengah: { flex: 1, alignItems: "center", justifyContent: "center" },
  info: { marginTop: 8, color: "#666" },
  list: { padding: 16, paddingTop: 4 },
  kosong: { textAlign: "center", color: "#666", marginTop: 40 },
  kartu: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  baris: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nama: { fontSize: 17, fontWeight: "bold", flexShrink: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeTeks: { color: "#fff", fontSize: 12, fontWeight: "600" },
  pemesan: { marginTop: 4, color: "#1565c0", fontWeight: "600" },
  teks: { marginTop: 4, color: "#444" },
  total: { marginTop: 6, fontWeight: "bold", color: "#1565c0" },
  catatan: { marginTop: 6, color: "#666", fontStyle: "italic" },
  aksi: { flexDirection: "row", gap: 10, marginTop: 12 },
  aksiTombol: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8 },
  aksiTeks: { color: "#fff", fontWeight: "600" },
  hijau: { backgroundColor: "#2e7d32" },
  merah: { backgroundColor: "#e53935" },
});
