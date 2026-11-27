import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";

type Props = NativeStackScreenProps<AppStackParamList, "FormLapangan">;

export default function FormLapanganScreen({ route, navigation }: Props) {
  const lap = route.params?.lapangan;
  const mengubah = !!lap;

  const [nama, setNama] = useState(lap?.nama ?? "");
  const [jenis, setJenis] = useState(lap?.jenis ?? "");
  const [harga, setHarga] = useState(lap ? String(lap.harga_per_jam) : "");
  const [deskripsi, setDeskripsi] = useState(lap?.deskripsi ?? "");
  const [fotoUrl, setFotoUrl] = useState(lap?.foto_url ?? "");
  const [aktif, setAktif] = useState(lap ? !!lap.aktif : true);
  const [loading, setLoading] = useState(false);

  const onSimpan = async () => {
    const hargaAngka = Number(harga);
    if (!nama.trim() || !jenis.trim()) {
      Alert.alert("Perhatian", "Nama dan jenis lapangan wajib diisi");
      return;
    }
    if (!Number.isInteger(hargaAngka) || hargaAngka <= 0) {
      Alert.alert(
        "Perhatian",
        "Harga per jam harus berupa angka bulat lebih dari 0",
      );
      return;
    }

    setLoading(true);
    try {
      const body = {
        nama: nama.trim(),
        jenis: jenis.trim(),
        harga_per_jam: hargaAngka,
        deskripsi: deskripsi.trim(),
        foto_url: fotoUrl.trim(),
        aktif,
      };
      if (mengubah) {
        await api.put(`/lapangan/${lap!.id}`, body);
      } else {
        await api.post("/lapangan", body);
      }
      Alert.alert(
        "Berhasil",
        mengubah ? "Lapangan berhasil diubah" : "Lapangan berhasil ditambahkan",
        [{ text: "OK", onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      Alert.alert("Gagal menyimpan", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.label}>Nama lapangan</Text>
      <TextInput
        style={styles.input}
        value={nama}
        onChangeText={setNama}
        placeholder="Contoh: Futsal A"
        editable={!loading}
      />

      <Text style={styles.label}>Jenis</Text>
      <TextInput
        style={styles.input}
        value={jenis}
        onChangeText={setJenis}
        placeholder="Contoh: Futsal, Badminton"
        editable={!loading}
      />

      <Text style={styles.label}>Harga per jam (Rp)</Text>
      <TextInput
        style={styles.input}
        value={harga}
        onChangeText={setHarga}
        placeholder="100000"
        keyboardType="number-pad"
        editable={!loading}
      />

      <Text style={styles.label}>Deskripsi (opsional)</Text>
      <TextInput
        style={[styles.input, styles.inputBesar]}
        value={deskripsi}
        onChangeText={setDeskripsi}
        placeholder="Contoh: Lapangan sintetis, ada kamar mandi"
        multiline
        editable={!loading}
      />

      <Text style={styles.label}>Link foto (opsional)</Text>
      <TextInput
        style={styles.input}
        value={fotoUrl}
        onChangeText={setFotoUrl}
        placeholder="https://..."
        autoCapitalize="none"
        keyboardType="url"
        editable={!loading}
      />

      <View style={styles.barisSwitch}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Lapangan aktif</Text>
          <Text style={styles.petunjuk}>
            Nonaktif = tidak tampil bagi pengguna dan tidak bisa dibooking
          </Text>
        </View>
        <Switch value={aktif} onValueChange={setAktif} disabled={loading} />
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
            {mengubah ? "Simpan perubahan" : "Tambah lapangan"}
          </Text>
        )}
      </Pressable>
      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#fff", flexGrow: 1 },
  label: { fontWeight: "600", marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputBesar: { minHeight: 80, textAlignVertical: "top" },
  petunjuk: { fontSize: 12, color: "#666" },
  barisSwitch: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  tombol: {
    backgroundColor: "#1e88e5",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 24,
  },
  tombolMati: { opacity: 0.7 },
  tombolTeks: { color: "#fff", fontSize: 16, fontWeight: "600" },
  info: { textAlign: "center", color: "#666", marginTop: 12 },
});
