import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import api, { TOKEN_KEY } from "../api/client";
import { User } from "../types";

type AuthContextType = {
  user: User | null;
  loading: boolean; // true selama pengecekan auto-login
  login: (email: string, password: string) => Promise<void>;
  register: (nama: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Auto-login: kalau ada token tersimpan, minta profil ke server
  useEffect(() => {
    const cekLogin = async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          const res = await api.get("/auth/profile");
          setUser(res.data.data);
        }
      } catch (err) {
        // Hanya hapus token kalau server bilang token tidak valid.
        // Kalau cuma gagal jaringan, token dipertahankan.
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          await SecureStore.deleteItemAsync(TOKEN_KEY);
        }
      } finally {
        setLoading(false);
      }
    };
    cekLogin();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    const { token, user: dataUser } = res.data.data;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setUser(dataUser);
  };

  const register = async (nama: string, email: string, password: string) => {
    await api.post("/auth/register", { nama, email, password });
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
