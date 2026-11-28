import { memo, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import OptimizedImage from "../components/OptimizedImage";
import { Lapangan } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah } from "../utils/format";

type Props = NativeStackScreenProps<AppStackParamList, "DaftarLapangan">;

type KartuProps = {
  item: Lapangan;
  onPilih: (id: number) => void;
};

const KartuLapangan = memo(function KartuLapangan({
  item,
  onPilih,
}: KartuProps) {
  return (
    <Pressable style={styles.kartu} onPress={() => onPilih(item.id)}>
      {item.foto_url ? (
        <OptimizedImage uri={item.foto_url} style={styles.foto} />
      ) : (
        <View style={[styles.foto, styles.fotoKosong]}>
          <Text style={styles.info}>Tidak ada foto</Text>
        </View>
      )}
      <View style={styles.isi}>
        <Text style={styles.nama}>{item.nama}</Text>
        <Text style={styles.jenis}>{item.jenis}</Text>
        <Text style={styles.harga}>{rupiah(item.harga_per_jam)} / jam</Text>
      </View>
    </Pressable>
  );
});

export default function DaftarLapanganScreen({ navigation }: Props) {
  const [data, setData] = useState<Lapangan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await api.get("/lapangan");
      setData(res.data.data);
    } catch (err) {
      Alert.alert("Gagal memuat lapangan", getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    muat().finally(() => setLoading(false));
  }, [muat]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await muat();
    setRefreshing(false);
  }, [muat]);

  const onPilih = useCallback(
    (id: number) => navigation.navigate("DetailLapangan", { id }),
    [navigation],
  );

  const keyExtractor = useCallback((item: Lapangan) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: { item: Lapangan }) => (
      <KartuLapangan item={item} onPilih={onPilih} />
    ),
    [onPilih],
  );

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
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ListEmptyComponent={
        <Text style={styles.kosong}>Belum ada lapangan tersedia</Text>
      }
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
    marginBottom: 16,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  foto: { width: "100%", height: 160 },
  fotoKosong: {
    backgroundColor: "#e0e0e0",
    alignItems: "center",
    justifyContent: "center",
  },
  isi: { padding: 12 },
  nama: { fontSize: 18, fontWeight: "bold" },
  jenis: { color: "#666", marginTop: 2 },
  harga: { color: "#1e88e5", fontWeight: "600", marginTop: 6 },
});
