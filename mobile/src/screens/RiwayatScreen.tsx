import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/client";
import StatusBadge from "../components/StatusBadge";
import SmallButton from "../components/SmallButton";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { Booking } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah, tampilTanggal } from "../utils/format";
import { radius, space, type } from "../theme";

type Props = NativeStackScreenProps<AppStackParamList, "Riwayat">;

const jam = (s: string) => parseInt(s.slice(0, 2), 10);

export default function RiwayatScreen({ navigation }: Props) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
  const aksen = isDark ? colors.success : colors.primary;

  const [data, setData] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await api.get("/booking/saya");
      setData(res.data.data);
    } catch (err) {
      Alert.alert("Gagal memuat riwayat", getErrorMessage(err));
    }
  }, []);

  // Muat ulang setiap layar ini kembali tampil (misalnya setelah mengubah booking)
  useFocusEffect(
    useCallback(() => {
      muat().finally(() => setLoading(false));
    }, [muat]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await muat();
    setRefreshing(false);
  };

  const ubah = (b: Booking) => {
    navigation.navigate("FormBooking", {
      bookingId: b.id,
      lapanganId: b.lapangan_id,
      lapanganNama: b.lapangan_nama,
      hargaPerJam: Math.round(
        b.total_harga / (jam(b.jam_selesai) - jam(b.jam_mulai)),
      ),
      tanggal: b.tanggal,
      jamMulai: b.jam_mulai,
      jamSelesai: b.jam_selesai,
      catatan: b.catatan ?? "",
    });
  };

  const batalkan = (b: Booking) => {
    Alert.alert(
      "Batalkan booking",
      `Batalkan booking ${b.lapangan_nama} pada ${tampilTanggal(b.tanggal)}?`,
      [
        { text: "Tidak", style: "cancel" },
        {
          text: "Ya, batalkan",
          style: "destructive",
          onPress: async () => {
            try {
              await api.put(`/booking/${b.id}`, { status: "dibatalkan" });
              await muat();
            } catch (err) {
              Alert.alert("Gagal membatalkan", getErrorMessage(err));
            }
          },
        },
      ],
    );
  };

  const hapus = (b: Booking) => {
    Alert.alert(
      "Hapus booking",
      "Booking ini akan dihapus dari riwayat. Lanjutkan?",
      [
        { text: "Tidak", style: "cancel" },
        {
          text: "Ya, hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/booking/${b.id}`);
              await muat();
            } catch (err) {
              Alert.alert("Gagal menghapus", getErrorMessage(err));
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" color={aksen} />
        <Text style={styles.info}>Menghubungkan ke server...</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.layar}
      data={data}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[aksen]}
          progressBackgroundColor={colors.surface}
        />
      }
      ListHeaderComponent={
        data.length > 0 ? (
          <View style={styles.kepala}>
            <Text style={styles.judul}>Riwayat booking</Text>
            <Text style={styles.sub}>{data.length} booking tercatat</Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.kosongWrap}>
          <Text style={styles.kosongJudul}>Belum ada booking</Text>
          <Text style={styles.kosongSub}>
            Booking yang kamu buat akan muncul di sini.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.kartu}>
          <View style={styles.baris}>
            <Text style={styles.nama} numberOfLines={1}>
              {item.lapangan_nama}
            </Text>
            <StatusBadge status={item.status} />
          </View>

          <Text style={styles.waktu}>
            {tampilTanggal(item.tanggal)} · {item.jam_mulai} –{" "}
            {item.jam_selesai}
          </Text>
          {!!item.catatan && (
            <Text style={styles.catatan}>Catatan: {item.catatan}</Text>
          )}

          <View style={styles.garis} />

          <View style={styles.bawah}>
            <View>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.total}>{rupiah(item.total_harga)}</Text>
            </View>
            <View style={styles.aksi}>
              {item.status === "menunggu" && (
                <SmallButton title="Ubah" onPress={() => ubah(item)} />
              )}
              {(item.status === "menunggu" || item.status === "disetujui") && (
                <SmallButton
                  title="Batalkan"
                  tone="danger"
                  onPress={() => batalkan(item)}
                />
              )}
              {(item.status === "ditolak" || item.status === "dibatalkan") && (
                <SmallButton
                  title="Hapus"
                  tone="neutral"
                  onPress={() => hapus(item)}
                />
              )}
            </View>
          </View>
        </View>
      )}
    />
  );
}

const buatStyles = (colors: Palette, isDark: boolean) =>
  StyleSheet.create({
    layar: { flex: 1, backgroundColor: colors.bg },
    tengah: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.bg,
    },
    info: { ...type.caption, color: colors.inkSoft, marginTop: space.md },
    list: { padding: space.lg, paddingBottom: space.xxl },
    kepala: { marginBottom: space.lg, marginTop: space.xs },
    judul: { ...type.display, color: colors.ink },
    sub: { ...type.body, color: colors.inkSoft, marginTop: space.xs },
    kosongWrap: {
      alignItems: "center",
      marginTop: 72,
      paddingHorizontal: space.xl,
    },
    kosongJudul: { ...type.title, color: colors.ink },
    kosongSub: {
      ...type.body,
      color: colors.inkSoft,
      textAlign: "center",
      marginTop: space.sm,
    },
    kartu: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      padding: space.lg,
      marginBottom: space.md,
    },
    baris: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    nama: {
      ...type.title,
      fontSize: 17,
      color: colors.ink,
      flex: 1,
      marginRight: space.md,
    },
    waktu: { ...type.body, color: colors.inkSoft, marginTop: space.sm },
    catatan: { ...type.caption, color: colors.inkSoft, marginTop: space.sm },
    garis: {
      height: 1,
      backgroundColor: colors.line,
      marginVertical: space.md,
    },
    bawah: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    totalLabel: { ...type.caption, color: colors.inkMuted },
    total: {
      ...type.title,
      fontSize: 17,
      color: isDark ? colors.success : colors.primary,
      marginTop: 2,
    },
    aksi: { flexDirection: "row", gap: space.sm },
  });
