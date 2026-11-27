import { Lapangan } from "../types";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  // Pengguna
  DaftarLapangan: undefined;
  DetailLapangan: { id: number };
  FormBooking: {
    bookingId?: number; // diisi kalau sedang mengubah booking
    lapanganId: number;
    lapanganNama: string;
    hargaPerJam: number;
    tanggal: string; // "2026-12-01"
    jamMulai: string; // "09:00"
    jamSelesai: string; // "11:00"
    catatan?: string;
  };
  Riwayat: undefined;
  // Pemilik
  PemilikHome: undefined;
  KelolaLapangan: undefined;
  BookingMasuk: undefined;
  FormLapangan: { lapangan?: Lapangan }; // kosong = tambah, terisi = ubah
  // Umum
  Profil: undefined;
};
