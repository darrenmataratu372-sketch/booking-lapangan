import { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { getErrorMessage } from "../utils/error";
import { AuthStackParamList } from "../navigation/types";
import Field from "../components/Field";
import Button from "../components/Button";
import { space, type } from "../theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => buatStyles(colors), [colors]);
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
    <ScrollView
      style={styles.layar}
      contentContainerStyle={styles.isi}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.kepala}>
        <Text style={styles.judul}>Buat akun baru</Text>
        <Text style={styles.sub}>
          Daftar sekali, lalu pesan lapangan kapan saja.
        </Text>
      </View>

      <Field
        label="Nama lengkap"
        placeholder="Nama sesuai identitasmu"
        autoCapitalize="words"
        value={nama}
        onChangeText={setNama}
        editable={!loading}
      />
      <Field
        label="Email"
        placeholder="nama@email.com"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        editable={!loading}
      />
      <Field
        label="Password"
        placeholder="Minimal 6 karakter"
        secureTextEntry
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      <View style={styles.aksi}>
        <Button title="Daftar" onPress={onRegister} loading={loading} />
      </View>

      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}
    </ScrollView>
  );
}

const buatStyles = (colors: Palette) =>
  StyleSheet.create({
    layar: { flex: 1, backgroundColor: colors.bg },
    isi: {
      flexGrow: 1,
      paddingHorizontal: space.xl,
      paddingTop: space.xl,
      paddingBottom: 48,
    },
    kepala: { marginBottom: space.xl },
    judul: { ...type.display, color: colors.ink },
    sub: {
      ...type.body,
      color: colors.inkSoft,
      marginTop: space.sm,
      lineHeight: 22,
    },
    aksi: { marginTop: space.sm },
    info: {
      ...type.caption,
      color: colors.inkSoft,
      textAlign: "center",
      marginTop: space.lg,
    },
  });
