import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../api/client";
import OptimizedImage from "../components/OptimizedImage";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { Lapangan } from "../types";
import { AppStackParamList } from "../navigation/types";
import { getErrorMessage } from "../utils/error";
import { rupiah } from "../utils/format";
import { radius, space, type } from "../theme";

type Props = NativeStackScreenProps<AppStackParamList, "DaftarLapangan">;
type Gaya = ReturnType<typeof buatStyles>;

type KartuProps = {
  item: Lapangan;
  onPilih: (id: number) => void;
  styles: Gaya;
};

const KartuLapangan = memo(function KartuLapangan({
  item,
  onPilih,
  styles,
}: KartuProps) {
  return (
    <Pressable
      onPress={() => onPilih(item.id)}
      style={({ pressed }) => [styles.kartu, pressed && styles.kartuTekan]}
    >
      <View>
        {item.foto_url ? (
          <OptimizedImage uri={item.foto_url} style={styles.foto} />
        ) : (
          <View style={[styles.foto, styles.fotoKosong]}>
            <Text style={styles.fotoKosongTeks}>Belum ada foto</Text>
          </View>
        )}
        <View style={styles.lencana}>
          <Text style={styles.lencanaTeks}>{item.jenis}</Text>
        </View>
      </View>
      <View style={styles.isi}>
        <Text style={styles.nama} numberOfLines={1}>
          {item.nama}
        </Text>
        <Text style={styles.harga}>
          {rupiah(item.harga_per_jam)}
          <Text style={styles.hargaSatuan}> / jam</Text>
        </Text>
      </View>
    </Pressable>
  );
});

export default function DaftarLapanganScreen({ navigation }: Props) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
  const aksen = isDark ? colors.success : colors.primary;

  const [data, setData] = useState<Lapangan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await api.get("/lapangan");
      setData(res.data.data);
    } catch (err) {
      Alert.alert("Gagal memuat lapangan", getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    muat().finally(() => setLoading(false));
  }, [muat]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await muat();
    setRefreshing(false);
  }, [muat]);

  const onPilih = useCallback(
    (id: number) => navigation.navigate("DetailLapangan", { id }),
    [navigation],
  );

  const keyExtractor = useCallback((item: Lapangan) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: { item: Lapangan }) => (
      <KartuLapangan item={item} onPilih={onPilih} styles={styles} />
    ),
    [onPilih, styles],
  );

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
      keyExtractor={keyExtractor}
      renderItem={renderItem}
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
            <Text style={styles.judul}>Pilih lapangan</Text>
            <Text style={styles.sub}>{data.length} lapangan tersedia</Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <Text style={styles.kosong}>Belum ada lapangan tersedia</Text>
      }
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
    kosong: {
      ...type.body,
      textAlign: "center",
      color: colors.inkSoft,
      marginTop: 60,
    },
    kartu: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      marginBottom: space.lg,
      overflow: "hidden",
    },
    kartuTekan: { opacity: 0.92 },
    foto: { width: "100%", height: 176 },
    fotoKosong: {
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    fotoKosongTeks: { ...type.caption, color: colors.inkSoft },
    lencana: {
      position: "absolute",
      top: space.md,
      left: space.md,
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
    isi: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: space.lg,
      paddingVertical: 14,
    },
    nama: {
      ...type.title,
      fontSize: 17,
      color: colors.ink,
      flex: 1,
      marginRight: space.md,
    },
    harga: {
      ...type.body,
      fontWeight: "700",
      color: isDark ? colors.success : colors.primary,
    },
    hargaSatuan: { fontWeight: "400", color: colors.inkSoft },
  });
