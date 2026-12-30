# Catatan peningkatan ARABIYA

## Fokus perubahan
- Mempertahankan materi, kosakata, tema dialog, dan struktur aplikasi yang sudah ada.
- Memperluas bank latihan dengan 20 soal kontekstual baru yang menargetkan kemahiran membaca, memahami informasi, merespons percakapan, memilih ungkapan sesuai situasi, menyusun kalimat, dan menyampaikan pendapat.
- Latihan lama tetap dipertahankan: penguasaan kosakata dua arah serta tata bahasa.
- Jumlah soal menjadi 228 apabila seluruh 100 entri kosakata pada data aktif digunakan (100 arti kata, 100 terjemahan, 8 tata bahasa, dan 20 latihan kemahiran).
- Memperbesar teks pertanyaan, pilihan jawaban berbahasa Arab, jawaban yang dikoreksi, serta penjelasan/koreksi.

## Catatan teknis
- Bank soal masih berupa pilihan ganda lokal seperti mekanisme aplikasi sebelumnya.
- Fitur percakapan AI dan evaluasi percakapan tetap menggunakan endpoint `/api/tutor` yang sudah ada.
- Progres latihan tetap memakai penyimpanan browser yang sudah ada.
- Build produksi belum dapat diverifikasi di lingkungan ini karena proses pemasangan dependensi npm melewati batas waktu. Jalankan `npm install` lalu `npm run build` di lingkungan pengembangan sebelum deploy.
