import axios from "axios";

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (err.response?.data?.message) {
      return String(err.response.data.message);
    }
    if (err.code === "ECONNABORTED") {
      return "Server tidak merespons. Coba lagi sebentar.";
    }
    return "Tidak dapat terhubung ke server. Periksa koneksi internet.";
  }
  return "Terjadi kesalahan tak terduga";
}
