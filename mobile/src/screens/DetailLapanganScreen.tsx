import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import OptimizedImage from "../components/OptimizedImage";
import Button from "../components/Button";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { JadwalLapangan, Lapangan } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { daftarTanggal, keTanggalString, pad2, rupiah } from "../utils/format";
import { radius, space, type } from "../theme";

type Props = NativeStackScreenProps<AppStackParamList, "DetailLapangan">;

export default function DetailLapanganScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
  const aksen = isDark ? colors.success : colors.primary;
  const insets = useSafeAreaInsets();
  const tanggalList = useMemo(() => daftarTanggal(14), []);

  const [lapangan, setLapangan] = useState<Lapangan | null>(null);
  const [loading, setLoading] = useState(true);
  const [tanggal, setTanggal] = useState(tanggalList[0].nilai);
  const [jadwal, setJadwal] = useState<JadwalLapangan | null>(null);
  const [loadingJadwal, setLoadingJadwal] = useState(false);
  const [mulai, setMulai] = useState<number | null>(null);
  const [durasi, setDurasi] = useState(1);

  // Data lapangan
  useEffect(() => {
    api
      .get(`/lapangan/${id}`)
      .then((res) => setLapangan(res.data.data))
      .catch((err) =>
        Alert.alert("Gagal memuat lapangan", getErrorMessage(err)),
      )
      .finally(() => setLoading(false));
  }, [id]);

  // Jadwal terisi, dimuat ulang setiap tanggal berganti
  useEffect(() => {
    let batal = false;
    setLoadingJadwal(true);
    setMulai(null);
    setDurasi(1);
    api
      .get(`/lapangan/${id}/jadwal`, { params: { tanggal } })
      .then((res) => {
        if (!batal) setJadwal(res.data.data);
      })
      .catch((err) => {
        if (!batal) Alert.alert("Gagal memuat jadwal", getErrorMessage(err));
      })
      .finally(() => {
        if (!batal) setLoadingJadwal(false);
      });
    return () => {
      batal = true;
    };
  }, [id, tanggal]);

  const jamBuka = jadwal ? parseInt(jadwal.jam_buka.slice(0, 2), 10) : 8;
  const jamTutup = jadwal ? parseInt(jadwal.jam_tutup.slice(0, 2), 10) : 22;
  const sekarang = new Date();
  const hariIni = tanggal === keTanggalString(sekarang);

  // Status satu slot jam: bebas, terisi (sudah dibooking), atau lewat (jam yang sudah lewat hari ini)
  const statusSlot = (jam: number): "bebas" | "terisi" | "lewat" => {
    if (hariIni && jam <= sekarang.getHours()) return "lewat";
    const terisi = jadwal?.terisi.some(
      (s) =>
        jam >= parseInt(s.jam_mulai.slice(0, 2), 10) &&
        jam < parseInt(s.jam_selesai.slice(0, 2), 10),
    );
    return terisi ? "terisi" : "bebas";
  };

  const slots = Array.from(
    { length: Math.max(jamTutup - jamBuka, 0) },
    (_, i) => jamBuka + i,
  );

  // Durasi maksimal = jumlah slot bebas berurutan sejak jam mulai
  let maxDurasi = 1;
  if (mulai !== null) {
    while (
      mulai + maxDurasi < jamTutup &&
      statusSlot(mulai + maxDurasi) === "bebas"
    ) {
      maxDurasi++;
    }
  }

  const selesai = mulai !== null ? mulai + durasi : null;
  const total =
    lapangan && mulai !== null ? lapangan.harga_per_jam * durasi : 0;

  const onPilih = (jam: number) => {
    if (statusSlot(jam) !== "bebas") return;
    setMulai(jam);
    setDurasi(1);
  };

  const onLanjut = () => {
    if (!lapangan || mulai === null || selesai === null) return;
    navigation.navigate("FormBooking", {
      lapanganId: lapangan.id,
      lapanganNama: lapangan.nama,
      hargaPerJam: lapangan.harga_per_jam,
      tanggal,
      jamMulai: `${pad2(mulai)}:00`,
      jamSelesai: `${pad2(selesai)}:00`,
    });
  };

  if (loading || !lapangan) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" color={aksen} />
        <Text style={styles.info}>Menghubungkan ke server...</Text>
      </View>
    );
  }

  return (
    <View style={styles.layar}>
      <ScrollView contentContainerStyle={styles.container}>
        <View>
          {lapangan.foto_url ? (
            <OptimizedImage
              uri={lapangan.foto_url}
              style={styles.foto}
              prioritas="high"
            />
          ) : (
            <View style={[styles.foto, styles.fotoKosong]}>
              <Text style={styles.info}>Belum ada foto</Text>
            </View>
          )}
          <View style={styles.lencana}>
            <Text style={styles.lencanaTeks}>{lapangan.jenis}</Text>
          </View>
        </View>

        <View style={styles.isi}>
          <Text style={styles.nama}>{lapangan.nama}</Text>
          <Text style={styles.harga}>
            {rupiah(lapangan.harga_per_jam)}
            <Text style={styles.hargaSatuan}> / jam</Text>
          </Text>
          {!!lapangan.deskripsi && (
            <Text style={styles.deskripsi}>{lapangan.deskripsi}</Text>
          )}

          <Text style={styles.bagian}>Pilih tanggal</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipJalur}
          >
            {tanggalList.map((t) => {
              const aktif = tanggal === t.nilai;
              return (
                <Pressable
                  key={t.nilai}
                  style={[styles.chip, aktif && styles.chipAktif]}
                  onPress={() => setTanggal(t.nilai)}
                >
                  <Text style={[styles.chipHari, aktif && styles.teksTerang]}>
                    {t.hari}
                  </Text>
                  <Text style={[styles.chipTgl, aktif && styles.teksTerang]}>
                    {t.tgl}
                  </Text>
                  <Text style={[styles.chipHari, aktif && styles.teksTerang]}>
                    {t.bulan}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.bagian}>Pilih jam mulai</Text>
          {loadingJadwal ? (
            <ActivityIndicator
              color={aksen}
              style={{ marginVertical: space.xl }}
            />
          ) : (
            <View style={styles.slotWrap}>
              {slots.map((jam) => {
                const st = statusSlot(jam);
                const dipilih =
                  mulai !== null && jam >= mulai && jam < mulai + durasi;
                return (
                  <Pressable
                    key={jam}
                    disabled={st !== "bebas"}
                    onPress={() => onPilih(jam)}
                    style={[
                      styles.slot,
                      st === "terisi" && styles.slotTerisi,
                      st === "lewat" && styles.slotLewat,
                      dipilih && styles.slotDipilih,
                    ]}
                  >
                    <Text
                      style={[
                        styles.slotTeks,
                        st === "terisi" && styles.slotTeksTerisi,
                        dipilih && styles.teksTerang,
                      ]}
                    >
                      {pad2(jam)}:00
                    </Text>
                    {st === "terisi" && (
                      <Text style={styles.slotKet}>Terisi</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}

          {mulai !== null && selesai !== null && (
            <View style={styles.ringkasan}>
              <View style={styles.baris}>
                <Text style={styles.ringkasLabel}>Durasi</Text>
                <View style={styles.stepper}>
                  <Pressable
                    style={[styles.stepTombol, durasi <= 1 && styles.stepMati]}
                    disabled={durasi <= 1}
                    onPress={() => setDurasi(durasi - 1)}
                  >
                    <Text style={styles.stepTeks}>−</Text>
                  </Pressable>
                  <Text style={styles.durasiTeks}>{durasi} jam</Text>
                  <Pressable
                    style={[
                      styles.stepTombol,
                      durasi >= maxDurasi && styles.stepMati,
                    ]}
                    disabled={durasi >= maxDurasi}
                    onPress={() => setDurasi(durasi + 1)}
                  >
                    <Text style={styles.stepTeks}>+</Text>
                  </Pressable>
                </View>
              </View>
              <View style={styles.garis} />
              <View style={styles.baris}>
                <Text style={styles.ringkasLabel}>Waktu</Text>
                <Text style={styles.ringkasNilai}>
                  {pad2(mulai)}:00 – {pad2(selesai)}:00
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View
        style={[
          styles.bilah,
          { paddingBottom: Math.max(insets.bottom, space.lg) },
        ]}
      >
        <View style={styles.bilahTotal}>
          <Text style={styles.bilahLabel}>Total</Text>
          <Text style={styles.bilahNilai}>
            {mulai !== null ? rupiah(total) : "Pilih jam dulu"}
          </Text>
        </View>
        <View style={styles.bilahTombol}>
          <Button title="Lanjut" onPress={onLanjut} disabled={mulai === null} />
        </View>
      </View>
    </View>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) => {
  const aksen = isDark ? colors.success : colors.primary;
  const latarTerisi = isDark ? colors.line : "#ECE8DD";
  return StyleSheet.create({
    layar: { flex: 1, backgroundColor: colors.bg },
    tengah: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.bg,
    },
    info: { ...type.caption, color: colors.inkSoft, marginTop: space.md },
    container: { paddingBottom: space.xl },
    foto: { width: "100%", height: 240 },
    fotoKosong: {
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    lencana: {
      position: "absolute",
      top: space.lg,
      left: space.lg,
      backgroundColor: "rgba(22, 33, 27, 0.72)",
      borderRadius: radius.pill,
      paddingHorizontal: space.md,
      paddingVertical: 5,
    },
    lencanaTeks: {
      ...type.label,
      color: "#F8F6F0",
      textTransform: "uppercase",
    },
    isi: { padding: space.lg },
    nama: { ...type.display, color: colors.ink },
    harga: {
      ...type.title,
      color: aksen,
      marginTop: space.sm,
    },
    hargaSatuan: { ...type.body, fontWeight: "400", color: colors.inkSoft },
    deskripsi: {
      ...type.body,
      color: colors.inkSoft,
      lineHeight: 22,
      marginTop: space.md,
    },
    bagian: {
      ...type.label,
      color: colors.inkSoft,
      textTransform: "uppercase",
      marginTop: space.xl,
      marginBottom: space.md,
    },
    chipJalur: { paddingRight: space.lg },
    chip: {
      width: 58,
      paddingVertical: 10,
      marginRight: space.sm,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
      alignItems: "center",
    },
    chipAktif: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipHari: {
      fontSize: 11,
      color: colors.inkSoft,
      textTransform: "uppercase",
    },
    chipTgl: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.ink,
      marginVertical: 2,
    },
    teksTerang: { color: colors.onPrimary },
    slotWrap: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
    slot: {
      width: "23%",
      paddingVertical: 12,
      borderRadius: radius.sm,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
      alignItems: "center",
    },
    slotTerisi: { backgroundColor: latarTerisi, borderColor: latarTerisi },
    slotLewat: { opacity: 0.4 },
    slotDipilih: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    slotTeks: { fontSize: 14, fontWeight: "600", color: colors.ink },
    slotTeksTerisi: {
      color: colors.inkMuted,
      textDecorationLine: "line-through",
      fontWeight: "400",
    },
    slotKet: { fontSize: 10, color: colors.inkMuted, marginTop: 1 },
    ringkasan: {
      marginTop: space.xl,
      padding: space.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
    },
    baris: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    garis: {
      height: 1,
      backgroundColor: colors.line,
      marginVertical: space.md,
    },
    ringkasLabel: { ...type.body, color: colors.inkSoft },
    ringkasNilai: { ...type.body, fontWeight: "600", color: colors.ink },
    stepper: { flexDirection: "row", alignItems: "center" },
    stepTombol: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 1,
      borderColor: aksen,
      alignItems: "center",
      justifyContent: "center",
    },
    stepMati: { opacity: 0.3 },
    stepTeks: { fontSize: 20, color: aksen, lineHeight: 22 },
    durasiTeks: {
      ...type.body,
      fontWeight: "600",
      color: colors.ink,
      minWidth: 64,
      textAlign: "center",
    },
    bilah: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: space.lg,
      paddingTop: space.md,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    bilahTotal: { flex: 1 },
    bilahLabel: { ...type.caption, color: colors.inkSoft },
    bilahNilai: { ...type.title, color: colors.ink, marginTop: 2 },
    bilahTombol: { width: 150 },
  });
};
