import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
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

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

export default function RootNavigator() {
  const { user, loading } = useAuth();

  // Selama cek auto-login berjalan
  if (loading) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" />
        <Text style={styles.teks}>Menghubungkan ke server...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <AuthStack.Navigator>
        <AuthStack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <AuthStack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: "Daftar Akun" }}
        />
      </AuthStack.Navigator>
    );
  }

  // Navigasi untuk pemilik
  if (user.role === "pemilik") {
    return (
      <AppStack.Navigator>
        <AppStack.Screen
          name="PemilikHome"
          component={PemilikHomeScreen}
          options={({ navigation }) => ({
            title: "Beranda Pemilik",
            headerRight: () => (
              <Pressable onPress={() => navigation.navigate("Profil")}>
                <Text style={styles.headerTombol}>Profil</Text>
              </Pressable>
            ),
          })}
        />
        <AppStack.Screen
          name="KelolaLapangan"
          component={KelolaLapanganScreen}
          options={({ navigation }) => ({
            title: "Kelola Lapangan",
            headerRight: () => (
              <Pressable
                onPress={() => navigation.navigate("FormLapangan", {})}
              >
                <Text style={styles.headerTombol}>Tambah</Text>
              </Pressable>
            ),
          })}
        />
        <AppStack.Screen
          name="FormLapangan"
          component={FormLapanganScreen}
          options={({ route }) => ({
            title: route.params?.lapangan ? "Ubah Lapangan" : "Tambah Lapangan",
          })}
        />
        <AppStack.Screen
          name="BookingMasuk"
          component={BookingMasukScreen}
          options={{ title: "Booking Masuk" }}
        />
        <AppStack.Screen
          name="Profil"
          component={ProfilScreen}
          options={{ title: "Profil" }}
        />
      </AppStack.Navigator>
    );
  }

  // Navigasi untuk pengguna
  return (
    <AppStack.Navigator>
      <AppStack.Screen
        name="DaftarLapangan"
        component={DaftarLapanganScreen}
        options={({ navigation }) => ({
          title: "Daftar Lapangan",
          headerRight: () => (
            <View style={styles.headerKanan}>
              <Pressable onPress={() => navigation.navigate("Riwayat")}>
                <Text style={styles.headerTombol}>Riwayat</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate("Profil")}>
                <Text style={styles.headerTombol}>Profil</Text>
              </Pressable>
            </View>
          ),
        })}
      />
      <AppStack.Screen
        name="DetailLapangan"
        component={DetailLapanganScreen}
        options={{ title: "Detail Lapangan" }}
      />
      <AppStack.Screen
        name="FormBooking"
        component={FormBookingScreen}
        options={{ title: "Form Booking" }}
      />
      <AppStack.Screen
        name="Riwayat"
        component={RiwayatScreen}
        options={{ title: "Riwayat Booking" }}
      />
      <AppStack.Screen
        name="Profil"
        component={ProfilScreen}
        options={{ title: "Profil" }}
      />
    </AppStack.Navigator>
  );
}

const styles = StyleSheet.create({
  tengah: { flex: 1, alignItems: "center", justifyContent: "center" },
  teks: { marginTop: 12, color: "#666" },
  headerKanan: { flexDirection: "row", gap: 16 },
  headerTombol: { color: "#1e88e5", fontSize: 16, fontWeight: "600" },
});
