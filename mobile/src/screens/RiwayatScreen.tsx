import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';
import { Booking, StatusBooking } from '../types';
import { AppStackParamList } from '../navigation/types';
import { getErrorMessage } from '../utils/error';
import { rupiah, tampilTanggal } from '../utils/format';

type Props = NativeStackScreenProps<AppStackParamList, 'Riwayat'>;

const WARNA: Record<StatusBooking, string> = {
  menunggu: '#f9a825',
  disetujui: '#2e7d32',
  ditolak: '#c62828',
  dibatalkan: '#757575',
};

const jam = (s: string) => parseInt(s.slice(0, 2), 10);

export default function RiwayatScreen({ navigation }: Props) {
  const [data, setData] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await api.get('/booking/saya');
      setData(res.data.data);
    } catch (err) {
      Alert.alert('Gagal memuat riwayat', getErrorMessage(err));
    }
  }, []);

  // Muat ulang setiap layar ini kembali tampil (misalnya setelah mengubah booking)
  useFocusEffect(
    useCallback(() => {
      muat().finally(() => setLoading(false));
    }, [muat])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await muat();
    setRefreshing(false);
  };

  const ubah = (b: Booking) => {
    navigation.navigate('FormBooking', {
      bookingId: b.id,
      lapanganId: b.lapangan_id,
      lapanganNama: b.lapangan_nama,
      hargaPerJam: Math.round(b.total_harga / (jam(b.jam_selesai) - jam(b.jam_mulai))),
      tanggal: b.tanggal,
      jamMulai: b.jam_mulai,
      jamSelesai: b.jam_selesai,
      catatan: b.catatan ?? '',
    });
  };

  const batalkan = (b: Booking) => {
    Alert.alert('Batalkan booking', `Batalkan booking ${b.lapangan_nama} pada ${tampilTanggal(b.tanggal)}?`, [
      { text: 'Tidak', style: 'cancel' },
      {
        text: 'Ya, batalkan',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.put(`/booking/${b.id}`, { status: 'dibatalkan' });
            await muat();
          } catch (err) {
            Alert.alert('Gagal membatalkan', getErrorMessage(err));
          }
        },
      },
    ]);
  };

  const hapus = (b: Booking) => {
    Alert.alert('Hapus booking', 'Booking ini akan dihapus dari riwayat. Lanjutkan?', [
      { text: 'Tidak', style: 'cancel' },
      {
        text: 'Ya, hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/booking/${b.id}`);
            await muat();
          } catch (err) {
            Alert.alert('Gagal menghapus', getErrorMessage(err));
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" />
        <Text style={styles.info}>Menghubungkan ke server...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={<Text style={styles.kosong}>Belum ada booking</Text>}
      renderItem={({ item }) => (
        <View style={styles.kartu}>
          <View style={styles.baris}>
            <Text style={styles.nama}>{item.lapangan_nama}</Text>
            <View style={[styles.badge, { backgroundColor: WARNA[item.status] }]}>
              <Text style={styles.badgeTeks}>{item.status}</Text>
            </View>
          </View>
          <Text style={styles.teks}>{tampilTanggal(item.tanggal)}</Text>
          <Text style={styles.teks}>
            {item.jam_mulai} - {item.jam_selesai}
          </Text>
          <Text style={styles.total}>{rupiah(item.total_harga)}</Text>
          {!!item.catatan && <Text style={styles.catatan}>Catatan: {item.catatan}</Text>}

          <View style={styles.aksi}>
            {item.status === 'menunggu' && (
              <Pressable style={[styles.aksiTombol, styles.biru]} onPress={() => ubah(item)}>
                <Text style={styles.aksiTeks}>Ubah</Text>
              </Pressable>
            )}
            {(item.status === 'menunggu' || item.status === 'disetujui') && (
              <Pressable style={[styles.aksiTombol, styles.merah]} onPress={() => batalkan(item)}>
                <Text style={styles.aksiTeks}>Batalkan</Text>
              </Pressable>
            )}
            {(item.status === 'ditolak' || item.status === 'dibatalkan') && (
              <Pressable style={[styles.aksiTombol, styles.abu]} onPress={() => hapus(item)}>
                <Text style={styles.aksiTeks}>Hapus</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  tengah: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  info: { marginTop: 8, color: '#666' },
  list: { padding: 16 },
  kosong: { textAlign: 'center', color: '#666', marginTop: 40 },
  kartu: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nama: { fontSize: 17, fontWeight: 'bold', flexShrink: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeTeks: { color: '#fff', fontSize: 12, fontWeight: '600' },
  teks: { marginTop: 4, color: '#444' },
  total: { marginTop: 6, fontWeight: 'bold', color: '#1565c0' },
  catatan: { marginTop: 6, color: '#666', fontStyle: 'italic' },
  aksi: { flexDirection: 'row', gap: 10, marginTop: 12 },
  aksiTombol: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  aksiTeks: { color: '#fff', fontWeight: '600' },
  biru: { backgroundColor: '#1e88e5' },
  merah: { backgroundColor: '#e53935' },
  abu: { backgroundColor: '#757575' },
});