import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah } from "../utils/format";

type Props = NativeStackScreenProps<AppStackParamList, "FormBooking">;

export default function FormBookingScreen({ route, navigation }: Props) {
  const p = route.params;
  const mengubah = p.bookingId !== undefined;

  const [tanggal, setTanggal] = useState(p.tanggal);
  const [jamMulai, setJamMulai] = useState(p.jamMulai);
  const [jamSelesai, setJamSelesai] = useState(p.jamSelesai);
  const [catatan, setCatatan] = useState(p.catatan ?? "");
  const [loading, setLoading] = useState(false);

  // Perkiraan total di layar. Angka resmi tetap dihitung server.
  const jam = (s: string) => parseInt(s.slice(0, 2), 10);
  const durasi = jam(jamSelesai) - jam(jamMulai);
  const estimasi =
    Number.isFinite(durasi) && durasi > 0 ? durasi * p.hargaPerJam : null;

  const onSimpan = async () => {
    if (!tanggal.trim() || !jamMulai.trim() || !jamSelesai.trim()) {
      Alert.alert("Perhatian", "Tanggal dan jam wajib diisi");
      return;
    }
    setLoading(true);
    try {
      const body = {
        tanggal: tanggal.trim(),
        jam_mulai: jamMulai.trim(),
        jam_selesai: jamSelesai.trim(),
        catatan: catatan.trim(),
      };
      if (mengubah) {
        await api.put(`/booking/${p.bookingId}`, body);
        Alert.alert("Berhasil", "Booking berhasil diubah", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        await api.post("/booking", { ...body, lapangan_id: p.lapanganId });
        Alert.alert(
          "Berhasil",
          "Booking dibuat, menunggu persetujuan pemilik",
          [{ text: "OK", onPress: () => navigation.replace("Riwayat") }],
        );
      }
    } catch (err) {
      Alert.alert(
        mengubah ? "Gagal mengubah" : "Booking gagal",
        getErrorMessage(err),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.judul}>{p.lapanganNama}</Text>
      <Text style={styles.sub}>
        {mengubah ? "Ubah booking" : "Booking baru"}
      </Text>

      <Text style={styles.label}>Tanggal</Text>
      <TextInput
        style={styles.input}
        value={tanggal}
        onChangeText={setTanggal}
        placeholder="YYYY-MM-DD"
        autoCapitalize="none"
        editable={!loading}
      />

      <Text style={styles.label}>Jam mulai</Text>
      <TextInput
        style={styles.input}
        value={jamMulai}
        onChangeText={setJamMulai}
        placeholder="09:00"
        autoCapitalize="none"
        editable={!loading}
      />

      <Text style={styles.label}>Jam selesai</Text>
      <TextInput
        style={styles.input}
        value={jamSelesai}
        onChangeText={setJamSelesai}
        placeholder="11:00"
        autoCapitalize="none"
        editable={!loading}
      />
      <Text style={styles.petunjuk}>
        Jam harus jam penuh (contoh 09:00), operasional 08:00 - 22:00.
      </Text>

      <Text style={styles.label}>Catatan (opsional)</Text>
      <TextInput
        style={[styles.input, styles.inputBesar]}
        value={catatan}
        onChangeText={setCatatan}
        placeholder="Contoh: latihan tim"
        multiline
        maxLength={255}
        editable={!loading}
      />

      <View style={styles.total}>
        <Text style={styles.totalLabel}>Perkiraan total</Text>
        <Text style={styles.totalNilai}>
          {estimasi !== null ? rupiah(estimasi) : "-"}
        </Text>
      </View>

      <Pressable
        style={[styles.tombol, loading && styles.tombolMati]}
        onPress={onSimpan}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.tombolTeks}>
            {mengubah ? "Simpan perubahan" : "Buat booking"}
          </Text>
        )}
      </Pressable>
      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#fff", flexGrow: 1 },
  judul: { fontSize: 22, fontWeight: "bold" },
  sub: { color: "#666", marginBottom: 12 },
  label: { fontWeight: "600", marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputBesar: { minHeight: 80, textAlignVertical: "top" },
  petunjuk: { fontSize: 12, color: "#666", marginTop: 6 },
  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#e3f2fd",
  },
  totalLabel: { fontWeight: "600" },
  totalNilai: { fontWeight: "bold", color: "#1565c0", fontSize: 16 },
  tombol: {
    backgroundColor: "#1e88e5",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  tombolMati: { opacity: 0.7 },
  tombolTeks: { color: "#fff", fontSize: 16, fontWeight: "600" },
  info: { textAlign: "center", color: "#666", marginTop: 12 },
});
