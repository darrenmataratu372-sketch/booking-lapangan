import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import Field from "../components/Field";
import Button from "../components/Button";
import SmallButton from "../components/SmallButton";
import OptimizedImage from "../components/OptimizedImage";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { radius, space, type } from "../theme";

type Props = NativeStackScreenProps<AppStackParamList, "FormLapangan">;

const MAKS_LEBAR = 1200; // piksel
const MAKS_BASE64 = 1_900_000; // di bawah batas backend (2.097.152 karakter)

export default function FormLapanganScreen({ route, navigation }: Props) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
  const aksen = isDark ? colors.success : colors.primary;

  const lap = route.params?.lapangan;
  const mengubah = !!lap;
  // Terisi setelah lapangan berhasil dibuat, supaya percobaan simpan ulang tidak membuat data ganda
  const idRef = useRef<number | null>(lap?.id ?? null);

  const [nama, setNama] = useState(lap?.nama ?? "");
  const [jenis, setJenis] = useState(lap?.jenis ?? "");
  const [harga, setHarga] = useState(lap ? String(lap.harga_per_jam) : "");
  const [deskripsi, setDeskripsi] = useState(lap?.deskripsi ?? "");
  const [aktif, setAktif] = useState(lap ? !!lap.aktif : true);
  const [loading, setLoading] = useState(false);

  // Foto: fotoUrl = foto yang sudah tersimpan, fotoBaru = foto yang baru dipilih (belum diunggah)
  const fotoUrl = lap?.foto_url ?? "";
  const [fotoBaru, setFotoBaru] = useState<string | null>(null);
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [hapusFoto, setHapusFoto] = useState(false);
  const [memproses, setMemproses] = useState(false);

  const tampilUri = pratinjau ?? (hapusFoto ? null : fotoUrl || null);

  const pilihFoto = async () => {
    const hasil = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [3, 2],
      quality: 1,
    });
    if (hasil.canceled) return;

    const asset = hasil.assets[0];
    setMemproses(true);
    try {
      const konteks = ImageManipulator.manipulate(asset.uri);
      konteks.resize({
        width: Math.min(asset.width || MAKS_LEBAR, MAKS_LEBAR),
      });
      const gambar = await konteks.renderAsync();
      const kecil = await gambar.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.7,
        base64: true,
      });
      if (!kecil.base64 || kecil.base64.length > MAKS_BASE64) {
        Alert.alert(
          "Foto terlalu besar",
          "Pilih foto lain atau potong bagian foto yang lebih kecil.",
        );
        return;
      }
      setFotoBaru(`data:image/jpeg;base64,${kecil.base64}`);
      setPratinjau(kecil.uri);
      setHapusFoto(false);
    } catch (err) {
      Alert.alert("Foto gagal diproses", getErrorMessage(err));
    } finally {
      setMemproses(false);
    }
  };

  const onHapusFoto = () => {
    setFotoBaru(null);
    setPratinjau(null);
    setHapusFoto(true);
  };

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
        // Foto lama dipertahankan kecuali diganti atau dihapus
        foto_url: fotoBaru || hapusFoto ? "" : fotoUrl,
        aktif,
      };

      if (idRef.current) {
        await api.put(`/lapangan/${idRef.current}`, body);
      } else {
        const res = await api.post("/lapangan", body);
        idRef.current = res.data.data.id;
      }

      try {
        if (fotoBaru) {
          await api.put(`/lapangan/${idRef.current}/foto`, {
            gambar: fotoBaru,
          });
        } else if (hapusFoto) {
          await api.put(`/lapangan/${idRef.current}/foto`, { gambar: null });
        }
      } catch (err) {
        Alert.alert(
          "Foto belum tersimpan",
          `Data lapangan sudah tersimpan, tetapi foto gagal diunggah: ${getErrorMessage(err)}\n\nTekan simpan lagi untuk mencoba ulang.`,
        );
        return;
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

      <Text style={styles.labelFoto}>Foto lapangan (opsional)</Text>
      <View style={styles.kotakFoto}>
        {tampilUri ? (
          <OptimizedImage uri={tampilUri} style={styles.pratinjau} />
        ) : (
          <View style={styles.fotoKosong}>
            <Text style={styles.fotoKosongTeks}>Belum ada foto</Text>
          </View>
        )}
        {memproses && (
          <View style={styles.penutup}>
            <ActivityIndicator color="#F8F6F0" />
          </View>
        )}
      </View>
      <View style={styles.aksiFoto}>
        <SmallButton
          title={tampilUri ? "Ganti foto" : "Pilih dari galeri"}
          onPress={pilihFoto}
          disabled={loading || memproses}
        />
        {!!tampilUri && (
          <SmallButton
            title="Hapus foto"
            tone="danger"
            onPress={onHapusFoto}
            disabled={loading || memproses}
          />
        )}
      </View>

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
          thumbColor={aktif ? aksen : isDark ? colors.inkMuted : "#FFFFFF"}
        />
      </View>

      <Button
        title={mengubah ? "Simpan perubahan" : "Tambah lapangan"}
        onPress={onSimpan}
        loading={loading}
        disabled={memproses}
      />
      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}
    </ScrollView>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) =>
  StyleSheet.create({
    layar: { flex: 1, backgroundColor: colors.bg },
    container: { padding: space.xl, paddingBottom: 48, flexGrow: 1 },
    kepala: { marginBottom: space.xl },
    penanda: {
      ...type.label,
      color: isDark ? colors.success : colors.primary,
      textTransform: "uppercase",
      marginBottom: space.sm,
    },
    judul: { ...type.display, color: colors.ink },
    dua: { flexDirection: "row", gap: space.md },
    separuh: { flex: 1 },
    labelFoto: {
      ...type.label,
      color: colors.inkSoft,
      textTransform: "uppercase",
      marginBottom: space.sm,
    },
    kotakFoto: {
      borderRadius: radius.lg,
      overflow: "hidden",
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.line,
    },
    pratinjau: { width: "100%", aspectRatio: 1.5 },
    fotoKosong: {
      width: "100%",
      aspectRatio: 1.5,
      alignItems: "center",
      justifyContent: "center",
    },
    fotoKosongTeks: { ...type.body, color: colors.inkSoft },
    penutup: {
      ...StyleSheet.absoluteFill,
      backgroundColor: "rgba(22, 33, 27, 0.55)",
      alignItems: "center",
      justifyContent: "center",
    },
    aksiFoto: {
      flexDirection: "row",
      gap: space.sm,
      marginTop: space.md,
      marginBottom: space.lg,
    },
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
