import { useCallback, useEffect, useState } from "react";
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
import api from "../api/client";
import { Lapangan } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah } from "../utils/format";

type Props = NativeStackScreenProps<AppStackParamList, "DaftarLapangan">;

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

  const onRefresh = async () => {
    setRefreshing(true);
    await muat();
    setRefreshing(false);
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
        <Text style={styles.kosong}>Belum ada lapangan tersedia</Text>
      }
      renderItem={({ item }) => (
        <Pressable
          style={styles.kartu}
          onPress={() => navigation.navigate("DetailLapangan", { id: item.id })}
        >
          {item.foto_url ? (
            <Image source={{ uri: item.foto_url }} style={styles.foto} />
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
