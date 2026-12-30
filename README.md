# ARABIYA

Aplikasi latihan dan penguasaan kosakata Bahasa Arab Fusha.

## Fokus aplikasi
1. **Latihan** — bank 1.000+ variasi soal pilihan ganda yang dibangun dari kosakata dan contoh kalimat, dilengkapi beberapa soal tata bahasa dalam konteks. Tersedia filter tipe latihan dan level, koreksi langsung, serta penjelasan.
2. **Kosakata** — perpustakaan kosakata Arab berharakat, arti bahasa Indonesia, kategori, dan contoh kalimat.
3. **Progres** — menyimpan jumlah latihan, skor, akurasi, dan kosakata favorit secara lokal di perangkat.

Menu materi belajar terpisah dan percakapan telah dihilangkan. Penjelasan ringkas dan contoh penggunaan tetap tersedia pada kartu kosakata serta umpan balik latihan.

## Menjalankan aplikasi
Memerlukan Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev
```

Untuk pemeriksaan produksi:

```bash
npm run build
npm run start
```

## Catatan konten
Bank soal saat ini dibentuk dari 100 entri kosakata yang ada. Redaksi pertanyaan dan urutan pilihan diacak untuk menghasilkan lebih dari seribu variasi latihan. Untuk memperluasnya menjadi ribuan soal yang benar-benar berbeda secara substansi, tambahkan kumpulan bacaan, teks kontekstual, pola morfologi, latihan susun kata, dan soal pemahaman yang telah ditinjau.
