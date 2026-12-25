# ARABIYA — Full-stack starter

Aplikasi belajar Bahasa Arab Fusha untuk percakapan sehari-hari. Dibangun dengan Next.js App Router, TypeScript, CSS responsif, Vercel Route Handler untuk AI tutor, localStorage untuk progres lokal, dan fondasi PWA untuk Android.

## Fitur yang sudah ada

- Dashboard bernuansa Arab modern (emerald, cream, gold) dengan logo ARABIYA baru.
- 10 tema pembelajaran Fusha, dialog berharakat dan terjemahan.
- Perpustakaan kosakata awal yang dapat ditambah melalui `src/data/content.ts`.
- Pencarian, kategori, dan penyimpanan kosakata.
- Grammar in Context termasuk pengantar **الْعَدَدُ وَالْمَعْدُودُ**.
- Latihan pilihan ganda.
- Guided Conversation dan Free Conversation melalui endpoint `/api/tutor`.
- Evaluasi percakapan setelah sesi selesai.
- Progres lokal menggunakan `localStorage`.
- PWA manifest, service worker cache dasar, dan ikon aplikasi.

> Catatan: paket ini adalah starter aplikasi yang dapat dikembangkan. Isi awal kosakata belum mencapai target 3.000 entri. Penambahan kosakata perlu dilakukan bertahap dan ditinjau akurasi bahasa Arabnya.

## Struktur proyek

```text
arabiya-app/
├── public/
│   ├── brand/arabiya-logo-full.png
│   ├── icons/icon-192.png
│   ├── icons/icon-512.png
│   ├── offline.html
│   └── sw.js
├── src/
│   ├── app/
│   │   ├── api/tutor/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── manifest.ts
│   │   └── page.tsx
│   └── data/content.ts
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── next-env.d.ts
```

## Deploy melalui GitHub + Vercel (tanpa Terminal)

1. Ekstrak ZIP di komputer.
2. Buka repository GitHub yang akan digunakan.
3. Unggah isi folder proyek ke root repository. Jangan mengunggah folder ZIP sebagai satu file.
4. Pastikan `package.json`, `src`, `public`, `tsconfig.json` dan `next.config.ts` berada di root repository.
5. Jika repository sebelumnya dibuat dari template Next.js, izinkan file proyek ini mengganti file dengan nama yang sama. Hapus file contoh yang sudah tidak diperlukan bila bertabrakan.
6. Buka Vercel → Add New → Project → Import repository `arabiya-app`.
7. Framework Preset pilih Next.js, Build Command `next build`, Install Command `npm install`, Output Directory biarkan default.
8. Klik Deploy. Setiap commit berikutnya ke branch yang terhubung akan memicu deployment baru.

## Mengaktifkan AI Tutor

AI tidak akan aktif hanya dengan mengunggah source code. Perlu API key dan billing API yang aktif pada akun penyedia.

1. Buat API key melalui https://platform.openai.com/api-keys.
2. Di Vercel, buka Project → Settings → Environment Variables.
3. Tambahkan `OPENAI_API_KEY` dengan nilai API key rahasia.
4. Tambahkan `OPENAI_MODEL` dengan model API yang tersedia untuk project Anda. Default starter: `gpt-6.3-astra`.
5. Pilih environment Production (dan Preview jika dibutuhkan), simpan, lalu lakukan Redeploy.
6. Jangan pernah menaruh API key di `page.tsx`, file JSON publik, atau repository GitHub.

Route Handler menggunakan Responses API di sisi server. Jika model tidak tersedia untuk project API Anda, ubah `OPENAI_MODEL` di Vercel ke model yang tersedia pada akun Anda. Dokumentasi: https://developers.openai.com/api/docs/guides/migrate-to-responses.

## PWA Android

Setelah website ter-deploy melalui HTTPS:
1. Buka domain ARABIYA dari Chrome Android.
2. Buka menu ⋮.
3. Pilih Install app atau Tambahkan ke layar utama.

Service worker yang disertakan menyediakan cache shell dasar. Tidak semua data dinamis/AI tersedia offline. Percakapan AI membutuhkan internet.

## Batasan versi awal

- Tidak ada login pengguna dan database cloud.
- Kosakata dan materi adalah data statis yang dibundel bersama aplikasi; target 3.000+ kata belum seluruhnya dimasukkan.
- Progres dan kosakata tersimpan hanya pada browser/perangkat yang digunakan. Tidak otomatis sinkron ke perangkat lain.
- AI memerlukan API key dan biaya penggunaan terpisah dari langganan ChatGPT.
- Endpoint AI starter belum memiliki autentikasi pengguna, kuota per akun, atau rate limiting terdistribusi. Jangan publikasikan ke pengguna luas sebelum menambahkan proteksi penyalahgunaan dan batas biaya.
- Konten bahasa Arab adalah materi awal dan sebaiknya ditinjau pengajar bahasa Arab sebelum dipakai sebagai kurikulum final.
