# ARABIYA – pembaruan interaksi belajar

Pembaruan ini mengubah alur latihan dan percakapan menjadi berbasis pilihan jawaban.

## Perubahan
- Tidak ada kolom pengetikan jawaban pada latihan maupun percakapan.
- Guided Conversation dan Free Conversation memakai pilihan respons.
- Evaluasi percakapan muncul setelah pengguna memilih Akhiri & evaluasi.
- Jika OPENAI_API_KEY tersedia, evaluasi AI memberikan umpan balik Fusha dalam bahasa Indonesia.
- Jika AI belum diaktifkan/gagal, aplikasi menampilkan evaluasi lokal yang menjelaskan keterbatasannya.
- Mode gelap dan terang, pilihan tema disimpan di localStorage.
- Latihan praktik menghasilkan bank soal dari seluruh kosakata yang ada, termasuk terjemahan dua arah serta soal tata bahasa dan Al-'Adad wa Al-Ma'dud.
- Penjelasan jawaban muncul setelah opsi dipilih; progres skor disimpan secara lokal.

## Cara menerapkan ke GitHub
Unggah/ganti file berikut dari folder paket ini ke repository:
- `src/app/page.tsx`
- `src/app/globals.css`
- `src/app/api/tutor/route.ts`

File lain dari paket sebelumnya tetap dipertahankan. Jangan menghapus `src/data/content.ts`, `src/app/layout.tsx`, `src/app/manifest.ts`, `public/sw.js`, ikon, atau `package.json`.

Setelah commit, Vercel akan menjalankan deployment otomatis.

## Aktivasi AI
Atur Environment Variable di Vercel:
- `OPENAI_API_KEY` = API key akun API kamu
- `OPENAI_MODEL` = `gpt-4.1-mini` (atau model lain yang tersedia untuk akun API kamu dan mendukung Responses API)

Lalu lakukan Redeploy. Tanpa API key, latihan pilihan lokal tetap berjalan dan percakapan memakai respons fallback; evaluasi tata bahasa mendalam membutuhkan AI aktif.

## Catatan
Bank soal dibuat dari kosakata yang sudah ada ditambah soal tata bahasa contoh. Jumlah soal bertambah ketika perpustakaan kosakata diperluas. Progres disimpan pada browser/perangkat yang digunakan, belum disinkronkan antarperangkat.
