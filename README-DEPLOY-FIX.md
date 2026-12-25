# Perbaikan deployment ARABIYA

## Error manifest.ts

Build sebelumnya gagal karena `purpose: "any maskable"` tidak sesuai dengan tipe `MetadataRoute.Manifest` pada versi Next.js yang dipakai. File `src/app/manifest.ts` pada paket ini sudah diperbaiki dengan menghilangkan properti `purpose` sehingga Next.js menggunakan nilai default yang valid.

## Jika ingin memperbaiki langsung di GitHub

1. Buka repository `arabiya-app`.
2. Buka `src/app/manifest.ts`.
3. Klik Edit (ikon pensil).
4. Ganti seluruh isi file dengan isi `src/app/manifest.ts` dari paket yang sudah diperbaiki.
5. Klik **Commit changes**.
6. Buka Vercel → Deployments dan tunggu deployment baru.

## Catatan

- Pastikan `package.json` berada di root repository, bukan di dalam folder `arabiya-starter`.
- Error yang terlihat pada screenshot adalah error TypeScript pada manifest. Perbaikan ini mengatasi error yang terlihat tersebut. Jika setelah build ulang masih ada error lain, kirim log terbaru agar bisa diperbaiki satu per satu.
- AI memerlukan `OPENAI_API_KEY` di Vercel → Settings → Environment Variables. Jangan masukkan API key ke file frontend atau repository GitHub.
