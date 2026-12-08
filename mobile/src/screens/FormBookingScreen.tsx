import { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import Field from "../components/Field";
import Button from "../components/Button";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah } from "../utils/format";
import { radius, space, type } from "../theme";

type Props = NativeStackScreenProps<AppStackParamList, "FormBooking">;

export default function FormBookingScreen({ route, navigation }: Props) {
  const p = route.params;
  const mengubah = p.bookingId !== undefined;
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);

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
      style={styles.layar}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.kepala}>
        <Text style={styles.penanda}>
          {mengubah ? "Ubah booking" : "Booking baru"}
        </Text>
        <Text style={styles.judul}>{p.lapanganNama}</Text>
      </View>

      <Field
        label="Tanggal"
        value={tanggal}
        onChangeText={setTanggal}
        placeholder="YYYY-MM-DD"
        autoCapitalize="none"
        editable={!loading}
      />

      <View style={styles.dua}>
        <View style={styles.separuh}>
          <Field
            label="Jam mulai"
            value={jamMulai}
            onChangeText={setJamMulai}
            placeholder="09:00"
            autoCapitalize="none"
            editable={!loading}
          />
        </View>
        <View style={styles.separuh}>
          <Field
            label="Jam selesai"
            value={jamSelesai}
            onChangeText={setJamSelesai}
            placeholder="11:00"
            autoCapitalize="none"
            editable={!loading}
          />
        </View>
      </View>
      <Text style={styles.petunjuk}>
        Jam harus jam penuh (contoh 09:00), operasional 08:00 - 22:00.
      </Text>

      <Field
        label="Catatan (opsional)"
        value={catatan}
        onChangeText={setCatatan}
        placeholder="Contoh: latihan tim"
        multiline
        maxLength={255}
        editable={!loading}
      />

      <View style={styles.total}>
        <View>
          <Text style={styles.totalLabel}>Perkiraan total</Text>
          <Text style={styles.totalCatatan}>
            Angka akhir dihitung server saat disimpan
          </Text>
        </View>
        <Text style={styles.totalNilai}>
          {estimasi !== null ? rupiah(estimasi) : "-"}
        </Text>
      </View>

      <Button
        title={mengubah ? "Simpan perubahan" : "Buat booking"}
        onPress={onSimpan}
        loading={loading}
      />
      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}
    </ScrollView>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) => {
  const aksen = isDark ? colors.success : colors.primary;
  return StyleSheet.create({
    layar: { flex: 1, backgroundColor: colors.bg },
    container: { padding: space.xl, paddingBottom: 48, flexGrow: 1 },
    kepala: { marginBottom: space.xl },
    penanda: {
      ...type.label,
      color: aksen,
      textTransform: "uppercase",
      marginBottom: space.sm,
    },
    judul: { ...type.display, color: colors.ink },
    dua: { flexDirection: "row", gap: space.md },
    separuh: { flex: 1 },
    petunjuk: {
      ...type.caption,
      color: colors.inkMuted,
      marginTop: -space.sm,
      marginBottom: space.lg,
    },
    total: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: space.lg,
      marginBottom: space.xl,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
    },
    totalLabel: { ...type.body, fontWeight: "600", color: colors.ink },
    totalCatatan: {
      ...type.caption,
      fontSize: 12,
      color: colors.inkMuted,
      marginTop: 2,
    },
    totalNilai: { ...type.title, color: aksen },
    info: {
      ...type.caption,
      color: colors.inkSoft,
      textAlign: "center",
      marginTop: space.lg,
    },
  });
};
