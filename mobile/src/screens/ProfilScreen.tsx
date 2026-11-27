import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function ProfilScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.sapaan}>Halo, {user?.nama}</Text>
      <Text style={styles.info}>Email: {user?.email}</Text>
      <Text style={styles.info}>Role: {user?.role}</Text>

      <Pressable style={styles.tombol} onPress={logout}>
        <Text style={styles.tombolTeks}>Keluar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  sapaan: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  info: { fontSize: 16, color: '#444', marginBottom: 4 },
  tombol: {
    backgroundColor: '#e53935',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginTop: 24,
  },
  tombolTeks: { color: '#fff', fontSize: 16, fontWeight: '600' },
});