import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/client";
import StatusBadge from "../components/StatusBadge";
import SmallButton from "../components/SmallButton";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { Booking, StatusBooking } from "../types";
import { getErrorMessage } from "../utils/error";
import { rupiah, tampilTanggal } from "../utils/format";
import { radius, space, type } from "../theme";

type Filter = StatusBooking | "semua";

const FILTER: Filter[] = [
  "menunggu",
  "disetujui",
  "ditolak",
  "dibatalkan",
  "semua",
];

export default function BookingMasukScreen() {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
  const aksen = isDark ? colors.success : colors.primary;

  const [filter, setFilter] = useState<Filter>("menunggu");
  const [data, setData] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async (f: Filter) => {
    try {
      const res = await api.get("/booking", {
        params: f === "semua" ? {} : { status: f },
      });
      setData(res.data.data);
    } catch (err) {
      Alert.alert("Gagal memuat booking", getErrorMessage(err));
    }
  }, []);

  // Jalan saat layar tampil dan setiap filter berganti
  useFocusEffect(
    useCallback(() => {
      muat(filter).finally(() => setLoading(false));
    }, [muat, filter]),
  );

  const onPilihFilter = (f: Filter) => {
    if (f === filter) return;
    setLoading(true);
    setFilter(f);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await muat(filter);
    setRefreshing(false);
  };

  const proses = (b: Booking, status: "disetujui" | "ditolak") => {
    const kata = status === "disetujui" ? "Setujui" : "Tolak";
    Alert.alert(
      `${kata} booking`,
      `${kata} booking ${b.pemesan_nama} untuk ${b.lapangan_nama} pada ${tampilTanggal(b.tanggal)} jam ${b.jam_mulai} - ${b.jam_selesai}?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: `Ya, ${kata.toLowerCase()}`,
          onPress: async () => {
            try {
              await api.patch(`/booking/${b.id}/status`, { status });
              await muat(filter);
            } catch (err) {
              Alert.alert("Gagal memproses", getErrorMessage(err));
              await muat(filter);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterWrap}
        >
          {FILTER.map((f) => {
            const aktif = filter === f;
            return (
              <Pressable
                key={f}
                style={[styles.chip, aktif && styles.chipAktif]}
                onPress={() => onPilihFilter(f)}
              >
                <Text style={[styles.chipTeks, aktif && styles.chipTeksAktif]}>
                  {f === "semua"
                    ? "Semua"
                    : f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.tengah}>
          <ActivityIndicator size="large" color={aksen} />
          <Text style={styles.info}>Menghubungkan ke server...</Text>
        </View>
      ) : (
        <FlatList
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
              <Text style={styles.jumlah}>{data.length} booking</Text>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.kosongWrap}>
              <Text style={styles.kosongJudul}>Tidak ada booking</Text>
              <Text style={styles.kosongSub}>
                Belum ada booking pada kategori ini.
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

              <Text style={styles.pemesan}>{item.pemesan_nama}</Text>
              <Text style={styles.email}>{item.pemesan_email}</Text>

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
                {item.status === "menunggu" && (
                  <View style={styles.aksi}>
                    <SmallButton
                      title="Setujui"
                      filled
                      onPress={() => proses(item, "disetujui")}
                    />
                    <SmallButton
                      title="Tolak"
                      tone="danger"
                      onPress={() => proses(item, "ditolak")}
                    />
                  </View>
                )}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    filterBar: { flexGrow: 0 },
    filterWrap: {
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
      gap: space.sm,
    },
    chip: {
      paddingVertical: 9,
      paddingHorizontal: 16,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
    },
    chipAktif: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipTeks: { fontSize: 14, fontWeight: "600", color: colors.inkSoft },
    chipTeksAktif: { color: colors.onPrimary },
    tengah: { flex: 1, alignItems: "center", justifyContent: "center" },
    info: { ...type.caption, color: colors.inkSoft, marginTop: space.md },
    list: {
      padding: space.lg,
      paddingTop: space.xs,
      paddingBottom: space.xxl,
    },
    jumlah: {
      ...type.label,
      color: colors.inkSoft,
      textTransform: "uppercase",
      marginBottom: space.md,
    },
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
    pemesan: {
      ...type.body,
      fontWeight: "600",
      color: colors.ink,
      marginTop: space.md,
    },
    email: { ...type.caption, color: colors.inkMuted, marginTop: 2 },
    waktu: { ...type.body, color: colors.inkSoft, marginTop: space.md },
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
