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

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onRegister = async () => {
    if (!nama.trim() || !email.trim() || !password) {
      Alert.alert("Perhatian", "Nama, email, dan password wajib diisi");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Perhatian", "Password minimal 6 karakter");
      return;
    }
    setLoading(true);
    try {
      await register(nama.trim(), email.trim(), password);
      Alert.alert("Berhasil", "Registrasi berhasil, silakan login", [
        { text: "OK", onPress: () => navigation.navigate("Login") },
      ]);
    } catch (err) {
      Alert.alert("Registrasi gagal", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Nama lengkap"
        value={nama}
        onChangeText={setNama}
        editable={!loading}
      />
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
        placeholder="Password (minimal 6 karakter)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      <Pressable
        style={[styles.tombol, loading && styles.tombolMati]}
        onPress={onRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.tombolTeks}>Daftar</Text>
        )}
      </Pressable>

      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}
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
});
