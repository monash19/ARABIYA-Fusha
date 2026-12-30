# ARABIYA — Fokus Latihan dan Kosakata

## Perubahan utama
- Menu Materi/Belajar dihapus dari navigasi dan halaman.
- Menu Percakapan dihapus dari navigasi dan halaman.
- Halaman Tata Bahasa terpisah dihapus; latihan tata bahasa dan pemakaian bahasa dimasukkan ke bank latihan berikutnya.
- Navigasi utama kini hanya Beranda, Latihan, Kosakata, dan Progres.
- Beranda diarahkan ke dua fokus utama: Latihan dan Perpustakaan Kosakata.
- Kosakata tetap memuat bentuk Arab berharakat, arti, kategori, dan contoh kalimat beserta terjemahannya.

## Bank latihan
- Bank soal dibuat secara lokal dari data kosakata yang ada, tanpa memerlukan API atau koneksi AI.
- Lima tipe dasar dibuat untuk setiap entri kosakata: memahami makna Arab, menerjemahkan ke Arab, memahami kalimat contoh, memilih kalimat yang sesuai, dan mengenali kategori kosakata.
- Setiap tipe memiliki variasi redaksi pertanyaan dan pilihan jawaban diacak. Dengan 100 entri kosakata, tersedia sedikitnya 1.000 variasi soal; beberapa entri juga menghasilkan latihan konteks tambahan.
- Filter berdasarkan tipe latihan dan tingkat (Pemula/Menengah/Lanjutan) disediakan.
- Koreksi, jawaban benar, dan penjelasan tampil setelah pengguna memilih jawaban.

## Catatan pengembangan konten
Jumlah variasi saat ini bersumber dari 100 entri kosakata yang sudah tersedia. Untuk meningkatkan kualitas hingga ribuan soal yang benar-benar berbeda secara pedagogis, perlu ditambahkan data baru yang terkurasi: teks bacaan, dialog pendek berbentuk soal (bukan fitur percakapan), variasi morfologi kata kerja, susunan kata, pemahaman instruksi, dan konteks penggunaan. Variasi redaksi atau pengacakan opsi tidak boleh dianggap sebagai pengetahuan baru.

## Menjalankan aplikasi
```bash
npm install
npm run build
npm run dev
```
