import { useMemo } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  NativeStackNavigationOptions,
  createNativeStackNavigator,
} from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { AppStackParamList, AuthStackParamList } from "./types";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ProfilScreen from "../screens/ProfilScreen";
import DaftarLapanganScreen from "../screens/DaftarLapanganScreen";
import DetailLapanganScreen from "../screens/DetailLapanganScreen";
import FormBookingScreen from "../screens/FormBookingScreen";
import RiwayatScreen from "../screens/RiwayatScreen";
import PemilikHomeScreen from "../screens/PemilikHomeScreen";
import KelolaLapanganScreen from "../screens/KelolaLapanganScreen";
import FormLapanganScreen from "../screens/FormLapanganScreen";
import BookingMasukScreen from "../screens/BookingMasukScreen";
import { space, type } from "../theme";

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

// Header bersih: judul kosong karena tiap layar sudah punya judul besar sendiri
const buatGayaHeader = (colors: Palette): NativeStackNavigationOptions => ({
  title: "",
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontWeight: "700", fontSize: 17, color: colors.ink },
  contentStyle: { backgroundColor: colors.bg },
});

function HeaderTombol({
  teks,
  onPress,
}: {
  teks: string;
  onPress: () => void;
}) {
  const { colors, isDark } = useTheme();
  const aksen = isDark ? colors.success : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => pressed && styles.tekan}
    >
      <Text style={[styles.headerTombol, { color: aksen }]}>{teks}</Text>
    </Pressable>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();
  const { colors, isDark } = useTheme();
  const gayaHeader = useMemo(() => buatGayaHeader(colors), [colors]);

  // Selama cek auto-login berjalan
  if (loading) {
    return (
      <View style={[styles.tengah, { backgroundColor: colors.bg }]}>
        <ActivityIndicator
          size="large"
          color={isDark ? colors.success : colors.primary}
        />
        <Text style={[styles.teks, { color: colors.inkSoft }]}>
          Menghubungkan ke server...
        </Text>
      </View>
    );
  }

  if (!user) {
    return (
      <AuthStack.Navigator screenOptions={gayaHeader}>
        <AuthStack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <AuthStack.Screen name="Register" component={RegisterScreen} />
      </AuthStack.Navigator>
    );
  }

  // Navigasi untuk pemilik
  if (user.role === "pemilik") {
    return (
      <AppStack.Navigator screenOptions={gayaHeader}>
        <AppStack.Screen
          name="PemilikHome"
          component={PemilikHomeScreen}
          options={({ navigation }) => ({
            headerRight: () => (
              <HeaderTombol
                teks="Profil"
                onPress={() => navigation.navigate("Profil")}
              />
            ),
          })}
        />
        <AppStack.Screen
          name="KelolaLapangan"
          component={KelolaLapanganScreen}
          options={({ navigation }) => ({
            headerRight: () => (
              <HeaderTombol
                teks="Tambah"
                onPress={() => navigation.navigate("FormLapangan", {})}
              />
            ),
          })}
        />
        <AppStack.Screen name="FormLapangan" component={FormLapanganScreen} />
        <AppStack.Screen
          name="BookingMasuk"
          component={BookingMasukScreen}
          options={{ title: "Booking Masuk" }}
        />
        <AppStack.Screen name="Profil" component={ProfilScreen} />
      </AppStack.Navigator>
    );
  }

  // Navigasi untuk pengguna
  return (
    <AppStack.Navigator screenOptions={gayaHeader}>
      <AppStack.Screen
        name="DaftarLapangan"
        component={DaftarLapanganScreen}
        options={({ navigation }) => ({
          headerRight: () => (
            <View style={styles.headerKanan}>
              <HeaderTombol
                teks="Riwayat"
                onPress={() => navigation.navigate("Riwayat")}
              />
              <HeaderTombol
                teks="Profil"
                onPress={() => navigation.navigate("Profil")}
              />
            </View>
          ),
        })}
      />
      <AppStack.Screen name="DetailLapangan" component={DetailLapanganScreen} />
      <AppStack.Screen name="FormBooking" component={FormBookingScreen} />
      <AppStack.Screen name="Riwayat" component={RiwayatScreen} />
      <AppStack.Screen name="Profil" component={ProfilScreen} />
    </AppStack.Navigator>
  );
}

const styles = StyleSheet.create({
  tengah: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  teks: { ...type.caption, marginTop: space.md },
  headerKanan: { flexDirection: "row", gap: space.xl },
  headerTombol: { fontSize: 15, fontWeight: "700" },
  tekan: { opacity: 0.6 },
});
