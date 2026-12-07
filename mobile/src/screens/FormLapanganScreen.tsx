import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import Field from "../components/Field";
import Button from "../components/Button";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { colors, radius, space, type } from "../theme";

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
      style={styles.layar}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.kepala}>
        <Text style={styles.penanda}>
          {mengubah ? "Ubah lapangan" : "Lapangan baru"}
        </Text>
        <Text style={styles.judul}>
          {mengubah ? lap!.nama : "Tambah lapangan"}
        </Text>
      </View>

      <Field
        label="Nama lapangan"
        value={nama}
        onChangeText={setNama}
        placeholder="Contoh: Futsal A"
        editable={!loading}
      />

      <View style={styles.dua}>
        <View style={styles.separuh}>
          <Field
            label="Jenis"
            value={jenis}
            onChangeText={setJenis}
            placeholder="Futsal"
            editable={!loading}
          />
        </View>
        <View style={styles.separuh}>
          <Field
            label="Harga / jam (Rp)"
            value={harga}
            onChangeText={setHarga}
            placeholder="100000"
            keyboardType="number-pad"
            editable={!loading}
          />
        </View>
      </View>

      <Field
        label="Deskripsi (opsional)"
        value={deskripsi}
        onChangeText={setDeskripsi}
        placeholder="Contoh: Lapangan sintetis, ada kamar mandi"
        multiline
        editable={!loading}
      />

      <Field
        label="Link foto (opsional)"
        value={fotoUrl}
        onChangeText={setFotoUrl}
        placeholder="https://..."
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        editable={!loading}
      />

      <View style={styles.kartuSwitch}>
        <View style={styles.switchTeks}>
          <Text style={styles.switchJudul}>Lapangan aktif</Text>
          <Text style={styles.petunjuk}>
            Nonaktif = tidak tampil bagi pengguna dan tidak bisa dibooking
          </Text>
        </View>
        <Switch
          value={aktif}
          onValueChange={setAktif}
          disabled={loading}
          trackColor={{ false: colors.line, true: colors.primarySoft }}
          thumbColor={aktif ? colors.primary : "#FFFFFF"}
        />
      </View>

      <Button
        title={mengubah ? "Simpan perubahan" : "Tambah lapangan"}
        onPress={onSimpan}
        loading={loading}
      />
      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space.xl, paddingBottom: 48, flexGrow: 1 },
  kepala: { marginBottom: space.xl },
  penanda: {
    ...type.label,
    color: colors.primary,
    textTransform: "uppercase",
    marginBottom: space.sm,
  },
  judul: { ...type.display, color: colors.ink },
  dua: { flexDirection: "row", gap: space.md },
  separuh: { flex: 1 },
  kartuSwitch: {
    flexDirection: "row",
    alignItems: "center",
    padding: space.lg,
    marginBottom: space.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  switchTeks: { flex: 1, marginRight: space.md },
  switchJudul: { ...type.body, fontWeight: "600", color: colors.ink },
  petunjuk: {
    ...type.caption,
    fontSize: 12,
    color: colors.inkMuted,
    marginTop: 2,
    lineHeight: 17,
  },
  info: {
    ...type.caption,
    color: colors.inkSoft,
    textAlign: "center",
    marginTop: space.lg,
  },
});
