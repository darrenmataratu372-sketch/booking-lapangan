import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import { JadwalLapangan, Lapangan } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { daftarTanggal, keTanggalString, pad2, rupiah } from "../utils/format";

type Props = NativeStackScreenProps<AppStackParamList, "DetailLapangan">;

export default function DetailLapanganScreen({ route, navigation }: Props) {
  const { id } = route.params;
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
        <ActivityIndicator size="large" />
        <Text style={styles.info}>Menghubungkan ke server...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {lapangan.foto_url ? (
        <Image source={{ uri: lapangan.foto_url }} style={styles.foto} />
      ) : (
        <View style={[styles.foto, styles.fotoKosong]}>
          <Text style={styles.info}>Tidak ada foto</Text>
        </View>
      )}

      <View style={styles.isi}>
        <Text style={styles.nama}>{lapangan.nama}</Text>
        <Text style={styles.jenis}>{lapangan.jenis}</Text>
        <Text style={styles.harga}>{rupiah(lapangan.harga_per_jam)} / jam</Text>
        {!!lapangan.deskripsi && (
          <Text style={styles.deskripsi}>{lapangan.deskripsi}</Text>
        )}

        <Text style={styles.bagian}>Pilih tanggal</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tanggalList.map((t) => (
            <Pressable
              key={t.nilai}
              style={[styles.chip, tanggal === t.nilai && styles.chipAktif]}
              onPress={() => setTanggal(t.nilai)}
            >
              <Text
                style={[
                  styles.chipHari,
                  tanggal === t.nilai && styles.teksPutih,
                ]}
              >
                {t.hari}
              </Text>
              <Text
                style={[
                  styles.chipTgl,
                  tanggal === t.nilai && styles.teksPutih,
                ]}
              >
                {t.tgl}
              </Text>
              <Text
                style={[
                  styles.chipHari,
                  tanggal === t.nilai && styles.teksPutih,
                ]}
              >
                {t.bulan}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.bagian}>Pilih jam mulai</Text>
        {loadingJadwal ? (
          <ActivityIndicator style={{ marginVertical: 16 }} />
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
                  <Text style={[styles.slotTeks, dipilih && styles.teksPutih]}>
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
            <View style={styles.durasiBaris}>
              <Text style={styles.bagianKecil}>Durasi</Text>
              <View style={styles.stepper}>
                <Pressable
                  style={[styles.stepTombol, durasi <= 1 && styles.stepMati]}
                  disabled={durasi <= 1}
                  onPress={() => setDurasi(durasi - 1)}
                >
                  <Text style={styles.stepTeks}>-</Text>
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
            <Text style={styles.ringkasTeks}>
              {pad2(mulai)}:00 - {pad2(selesai)}:00
            </Text>
            <Text style={styles.total}>Total {rupiah(total)}</Text>
          </View>
        )}

        <Pressable
          style={[styles.tombol, mulai === null && styles.tombolMati]}
          disabled={mulai === null}
          onPress={onLanjut}
        >
          <Text style={styles.tombolTeks}>Lanjut</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tengah: { flex: 1, alignItems: "center", justifyContent: "center" },
  info: { marginTop: 8, color: "#666" },
  container: { backgroundColor: "#fff", paddingBottom: 32 },
  foto: { width: "100%", height: 220 },
  fotoKosong: {
    backgroundColor: "#e0e0e0",
    alignItems: "center",
    justifyContent: "center",
  },
  isi: { padding: 16 },
  nama: { fontSize: 22, fontWeight: "bold" },
  jenis: { color: "#666", marginTop: 2 },
  harga: { color: "#1e88e5", fontWeight: "600", fontSize: 16, marginTop: 6 },
  deskripsi: { marginTop: 10, color: "#444", lineHeight: 20 },
  bagian: { fontSize: 16, fontWeight: "600", marginTop: 20, marginBottom: 8 },
  bagianKecil: { fontSize: 15, fontWeight: "600" },
  chip: {
    width: 62,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
  },
  chipAktif: { backgroundColor: "#1e88e5", borderColor: "#1e88e5" },
  chipHari: { fontSize: 12, color: "#666" },
  chipTgl: { fontSize: 18, fontWeight: "bold" },
  teksPutih: { color: "#fff" },
  slotWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  slot: {
    width: "23%",
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#1e88e5",
    alignItems: "center",
  },
  slotTerisi: { backgroundColor: "#ffebee", borderColor: "#ef9a9a" },
  slotLewat: {
    backgroundColor: "#eeeeee",
    borderColor: "#e0e0e0",
    opacity: 0.6,
  },
  slotDipilih: { backgroundColor: "#1e88e5" },
  slotTeks: { fontWeight: "600" },
  slotKet: { fontSize: 10, color: "#c62828" },
  ringkasan: {
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#e3f2fd",
  },
  durasiBaris: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepper: { flexDirection: "row", alignItems: "center" },
  stepTombol: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1e88e5",
    alignItems: "center",
    justifyContent: "center",
  },
  stepMati: { opacity: 0.35 },
  stepTeks: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  durasiTeks: { marginHorizontal: 14, fontSize: 16, fontWeight: "600" },
  ringkasTeks: { marginTop: 10, fontSize: 16 },
  total: { marginTop: 4, fontSize: 18, fontWeight: "bold", color: "#1565c0" },
  tombol: {
    backgroundColor: "#1e88e5",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  tombolMati: { opacity: 0.4 },
  tombolTeks: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
