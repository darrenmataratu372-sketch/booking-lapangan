export type Role = "pemilik" | "pengguna";

export interface User {
  id: number;
  nama: string;
  email: string;
  role: Role;
}

export interface Lapangan {
  id: number;
  nama: string;
  jenis: string;
  harga_per_jam: number;
  deskripsi: string | null;
  foto_url: string | null;
  aktif: number;
  created_at: string;
}

export interface SlotTerisi {
  jam_mulai: string; // "09:00"
  jam_selesai: string; // "11:00"
  status: "menunggu" | "disetujui";
}

export interface JadwalLapangan {
  lapangan_id: number;
  tanggal: string; // "2026-12-01"
  jam_buka: string; // "08:00"
  jam_tutup: string; // "22:00"
  terisi: SlotTerisi[];
}

export type StatusBooking = "menunggu" | "disetujui" | "ditolak" | "dibatalkan";

export interface Booking {
  id: number;
  user_id: number;
  lapangan_id: number;
  tanggal: string; // "2026-12-01"
  jam_mulai: string; // "09:00"
  jam_selesai: string; // "11:00"
  total_harga: number;
  status: StatusBooking;
  catatan: string | null;
  created_at: string;
  lapangan_nama: string;
  lapangan_jenis: string;
  lapangan_foto_url: string | null;
  pemesan_nama: string;
  pemesan_email: string;
}
