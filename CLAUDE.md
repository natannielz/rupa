# Rupa

Pembuat portofolio satu halaman. Nuxt 4 (Vue) untuk tampilan dan server, SQLite bawaan Node, Three.js.

## Perintah
- `npm run dev`: server lokal di port 3000. `.env` wajib ada (lihat `.env.example`).
- `npm run typecheck`, `npm run build`, `npm test`. Tes API memakai hasil build, jadi jalankan build dulu.
- `npm run storyboard`: buat ulang `docs/storyboard.html`. Jalankan setiap kali `app/rupa/shapes.ts` atau `app/rupa/scenes.ts` berubah.

## Aturan proyek
- Bentuk ada di `app/rupa/shapes.ts` (fungsi murni), urutan adegan di `app/rupa/scenes.ts`, penggambaran di `app/rupa/stage.ts`. Landing dan storyboard membaca sumber yang sama.
- Semua data portofolio lewat `parsePortfolio` di `shared/portfolio.ts` sebelum disimpan.
- `GEMINI_API_KEY` hanya dibaca di `server/api/susun.post.ts` lewat `process.env`. Jangan pindahkan ke `runtimeConfig` atau ke kode di `app/`.
- Kalau tampilan halaman publik atau `server/utils/contoh.ts` berubah, jalankan `npm run tangkap -- <alamat server>` (butuh Chrome) supaya gambar contoh di landing ikut baru.
- `app/rupa/stage.ts` hanya boleh diimpor secara dinamis supaya Three.js tidak ikut bundel awal.

## Alur Git
- Remote: `natannielz/rupa` di GitHub (public). PR ditujukan ke `main`.
- Merge ke `main` tidak men-deploy apa pun. Deploy dijalankan manual di VPS, lihat "Deploy ke VPS" di README. Jangan tulis alamat server, email, atau isi `.env` di repo.
