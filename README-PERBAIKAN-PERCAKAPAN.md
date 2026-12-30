# Pembaruan Fitur Percakapan ARABIYA

## Perubahan
- Percakapan kini mendukung jawaban yang diketik langsung oleh pengguna dalam bahasa Arab (atau bahasa yang ingin dikoreksi), bukan hanya memilih opsi.
- Pilihan jawaban menjadi contoh opsional, bukan satu-satunya cara berinteraksi.
- Tutor AI diminta menjaga kesinambungan konteks: respons dan pertanyaan berikutnya harus berkaitan dengan jawaban terakhir pengguna.
- Pilihan contoh harus relevan dengan pertanyaan yang sedang dibahas, bukan ungkapan generik.
- Respons tutor menampilkan terjemahan bahasa Indonesia dan koreksi singkat bila memang diperlukan.
- Evaluasi akhir membedakan jawaban yang diketik dan pilihan contoh; tutor tidak boleh mengarang kesalahan atau menilai pelafalan tanpa audio.
- Ukuran teks Arab pada percakapan dan evaluasi diperbesar.

## Konfigurasi
Fitur percakapan dinamis membutuhkan `OPENAI_API_KEY` pada environment server (misalnya Vercel → Settings → Environment Variables), kemudian redeploy aplikasi. Tanpa kunci tersebut, percakapan tidak dapat meminta respons AI lanjutan; aplikasi akan menampilkan pesan konfigurasi/koneksi, bukan membuat dialog pengganti yang tidak sesuai konteks.

## Verifikasi
Jalankan `npm install` lalu `npm run build` sebelum deployment. Instalasi dependensi pada lingkungan penyusunan ini mengalami timeout sehingga build produksi belum dapat diverifikasi di sini.
