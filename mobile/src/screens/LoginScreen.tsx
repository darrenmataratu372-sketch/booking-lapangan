import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { getErrorMessage } from "../utils/error";
import { AuthStackParamList } from "../navigation/types";
import Field from "../components/Field";
import Button from "../components/Button";
import { space, type } from "../theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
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
    <ScrollView
      style={styles.layar}
      contentContainerStyle={styles.isi}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.kepala}>
        <View style={styles.lambang}>
          <View style={styles.lapangan}>
            <View style={styles.garisTengah} />
            <View style={styles.lingkaran} />
          </View>
        </View>
        <Text style={styles.judul}>Booking Lapangan</Text>
        <Text style={styles.sub}>
          Pesan lapangan favoritmu tanpa antre dan tanpa telepon.
        </Text>
      </View>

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
        placeholder="Masukkan password"
        secureTextEntry
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      <View style={styles.aksi}>
        <Button title="Masuk" onPress={onLogin} loading={loading} />
      </View>

      {loading && <Text style={styles.info}>Menghubungkan ke server...</Text>}

      <Pressable
        onPress={() => navigation.navigate("Register")}
        disabled={loading}
        style={styles.tautan}
      >
        <Text style={styles.tautanTeks}>
          Belum punya akun? <Text style={styles.tautanTebal}>Daftar</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) =>
  StyleSheet.create({
    layar: { flex: 1, backgroundColor: colors.bg },
    isi: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: space.xl,
      paddingVertical: 48,
    },
    kepala: { marginBottom: space.xxl },
    lambang: {
      width: 60,
      height: 60,
      borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: space.xl,
    },
    lapangan: {
      width: 36,
      height: 28,
      borderWidth: 1.5,
      borderColor: colors.onPrimary,
      borderRadius: 4,
      alignItems: "center",
      justifyContent: "center",
    },
    garisTengah: {
      position: "absolute",
      width: 1.5,
      height: "100%",
      backgroundColor: colors.onPrimary,
    },
    lingkaran: {
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.onPrimary,
      backgroundColor: colors.primary,
    },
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
    tautan: { marginTop: space.xl, alignItems: "center", padding: space.sm },
    tautanTeks: { ...type.body, color: colors.inkSoft },
    tautanTebal: {
      color: isDark ? colors.success : colors.primary,
      fontWeight: "700",
    },
  });
