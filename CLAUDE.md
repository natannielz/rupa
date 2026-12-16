# Rupa

Pembuat portofolio satu halaman. Nuxt 4 (Vue) untuk tampilan dan server, SQLite bawaan Node, Three.js.

## Perintah
- `npm run dev`: server lokal di port 3000. `.env` wajib ada (lihat `.env.example`).
- `npm run typecheck`, `npm run build`, `npm test`. Tes API memakai hasil build, jadi jalankan build dulu.
- `npm run storyboard`: buat ulang `docs/storyboard.html`. Jalankan setiap kali `app/rupa/shapes.ts` atau `app/rupa/scenes.ts` berubah.

## Aturan proyek
- Bentuk ada di `app/rupa/shapes.ts` (fungsi murni), urutan adegan di `app/rupa/scenes.ts`, penggambaran di `app/rupa/stage.ts`. Landing dan storyboard membaca sumber yang sama.
- Semua data portofolio lewat `parsePortfolio` di `shared/portfolio.ts` sebelum disimpan.
- `app/rupa/stage.ts` hanya boleh diimpor secara dinamis supaya Three.js tidak ikut bundel awal.

## Alur Git
- PR ditujukan ke `main`. Belum ada deploy otomatis dan belum ada remote.
