import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/error";
import { AuthStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Perhatian", "Email dan password wajib diisi");
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      // Berhasil: layar otomatis pindah karena user sudah terisi
    } catch (err) {
      Alert.alert("Login gagal", getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.judul}>Booking Lapangan</Text>
      <Text style={styles.sub}>Masuk ke akunmu</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        editable={!loading}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      <Pressable
        style={[styles.tombol, loading && styles.tombolMati]}
        onPress={onLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.tombolTeks}>Masuk</Text>
        )}
      </Pressable>

      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}

      <Pressable
        onPress={() => navigation.navigate("Register")}
        disabled={loading}
      >
        <Text style={styles.link}>Belum punya akun? Daftar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  judul: { fontSize: 28, fontWeight: "bold", textAlign: "center" },
  sub: { textAlign: "center", color: "#666", marginBottom: 24, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  tombol: {
    backgroundColor: "#1e88e5",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 4,
  },
  tombolMati: { opacity: 0.7 },
  tombolTeks: { color: "#fff", fontSize: 16, fontWeight: "600" },
  info: { textAlign: "center", color: "#666", marginTop: 12 },
  link: { textAlign: "center", color: "#1e88e5", marginTop: 20 },
});
