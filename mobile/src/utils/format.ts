const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const pad2 = (n: number) => String(n).padStart(2, "0");

// 100000 -> "Rp 100.000"
export const rupiah = (n: number) =>
  "Rp " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// Date -> "YYYY-MM-DD" memakai zona waktu perangkat
export function keTanggalString(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// Daftar tanggal mulai hari ini sampai `jumlah` hari ke depan
export function daftarTanggal(jumlah = 14) {
  return Array.from({ length: jumlah }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      nilai: keTanggalString(d),
      hari: HARI[d.getDay()],
      tgl: d.getDate(),
      bulan: BULAN[d.getMonth()],
    };
  });
}

// "2026-12-01" -> "1 Des 2026"
export function tampilTanggal(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return `${d} ${BULAN[m - 1]} ${y}`;
}
