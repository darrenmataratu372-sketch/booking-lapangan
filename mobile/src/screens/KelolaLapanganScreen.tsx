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
import OptimizedImage from "../components/OptimizedImage";
import SmallButton from "../components/SmallButton";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { Lapangan } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah } from "../utils/format";
import { radius, space, type } from "../theme";

type Props = NativeStackScreenProps<AppStackParamList, "KelolaLapangan">;

function AktifBadge({ aktif }: { aktif: boolean }) {
  const { colors, isDark } = useTheme();
  const warna = aktif ? colors.success : colors.inkSoft;
  const latarNonaktif = isDark ? colors.line : "#ECE8DD";
  return (
    <View
      style={[
        gayaBadge.badge,
        { backgroundColor: aktif ? colors.successSoft : latarNonaktif },
      ]}
    >
      <View style={[gayaBadge.titik, { backgroundColor: warna }]} />
      <Text style={[gayaBadge.badgeTeks, { color: warna }]}>
        {aktif ? "Aktif" : "Nonaktif"}
      </Text>
    </View>
  );
}

export default function KelolaLapanganScreen({ navigation }: Props) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
  const aksen = isDark ? colors.success : colors.primary;

  const [data, setData] = useState<Lapangan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await api.get("/lapangan"); // pemilik melihat semua, termasuk yang nonaktif
      setData(res.data.data);
    } catch (err) {
      Alert.alert("Gagal memuat lapangan", getErrorMessage(err));
    }
  }, []);

  // Muat ulang setiap layar ini kembali tampil (setelah tambah atau ubah)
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

  const hapus = (l: Lapangan) => {
    Alert.alert(
      "Hapus lapangan",
      `Hapus "${l.nama}"? Tindakan ini tidak bisa dibatalkan.`,
      [
        { text: "Tidak", style: "cancel" },
        {
          text: "Ya, hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/lapangan/${l.id}`);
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
            <Text style={styles.judul}>Lapangan saya</Text>
            <Text style={styles.sub}>{data.length} lapangan terdaftar</Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.kosongWrap}>
          <Text style={styles.kosongJudul}>Belum ada lapangan</Text>
          <Text style={styles.kosongSub}>
            Tekan Tambah di kanan atas untuk membuat lapangan pertama.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.kartu}>
          <View style={styles.baris}>
            {item.foto_url ? (
              <OptimizedImage uri={item.foto_url} style={styles.foto} />
            ) : (
              <View style={[styles.foto, styles.fotoKosong]}>
                <Text style={styles.fotoKosongTeks}>Tanpa foto</Text>
              </View>
            )}
            <View style={styles.isi}>
              <Text style={styles.nama} numberOfLines={1}>
                {item.nama}
              </Text>
              <Text style={styles.jenis}>{item.jenis}</Text>
              <Text style={styles.harga}>
                {rupiah(item.harga_per_jam)}
                <Text style={styles.hargaSatuan}> / jam</Text>
              </Text>
              <AktifBadge aktif={!!item.aktif} />
            </View>
          </View>

          <View style={styles.garis} />

          <View style={styles.aksi}>
            <SmallButton
              title="Ubah"
              onPress={() =>
                navigation.navigate("FormLapangan", { lapangan: item })
              }
            />
            <SmallButton
              title="Hapus"
              tone="danger"
              onPress={() => hapus(item)}
            />
          </View>
        </View>
      )}
    />
  );
}

const gayaBadge = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: space.sm,
  },
  titik: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  badgeTeks: { fontSize: 12, fontWeight: "600" },
});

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
      lineHeight: 22,
    },
    kartu: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      padding: space.lg,
      marginBottom: space.md,
    },
    baris: { flexDirection: "row" },
    foto: { width: 88, height: 88, borderRadius: radius.md },
    fotoKosong: {
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    fotoKosongTeks: { ...type.caption, fontSize: 11, color: colors.inkSoft },
    isi: { flex: 1, marginLeft: space.md },
    nama: { ...type.title, fontSize: 17, color: colors.ink },
    jenis: { ...type.caption, color: colors.inkSoft, marginTop: 2 },
    harga: {
      ...type.body,
      fontWeight: "700",
      color: isDark ? colors.success : colors.primary,
      marginTop: space.xs,
    },
    hargaSatuan: { fontWeight: "400", color: colors.inkSoft },
    garis: {
      height: 1,
      backgroundColor: colors.line,
      marginVertical: space.md,
    },
    aksi: { flexDirection: "row", gap: space.sm },
  });
