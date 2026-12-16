# Rupa

Web portofolio kelompok untuk mata kuliah UI Lanjut. Front end saja: Nuxt 4 (Vue) yang dibangun jadi HTML statis, dan Three.js. Tidak ada login, server, database, atau API AI.

## Perintah
- `npm run dev`: server lokal di port 3000. Tidak butuh `.env`.
- `npm run typecheck`, `npm run build` (hasil di `.output/public`), `npm test`.
- `npm run storyboard`: buat ulang `docs/storyboard.html`. Jalankan setiap kali `app/rupa/shapes.ts` atau `app/rupa/scenes.ts` berubah.

## Aturan proyek
- Satu anggota satu file di `app/anggota/<nama>.ts`, gambarnya di `public/anggota/<nama>/`. Terdaftar otomatis lewat `app/utils/anggota.ts`; nama file menjadi alamat `/p/<nama>`. Cara mengisi ada di README.
- Kalau tipe `Anggota` di `shared/portfolio.ts` berubah, sesuaikan juga `app/anggota/_template.ts` dan `test/anggota.test.ts`.
- Bentuk ada di `app/rupa/shapes.ts` (fungsi murni), urutan adegan di `app/rupa/scenes.ts`, penggambaran di `app/rupa/stage.ts`. Beranda dan storyboard membaca sumber yang sama.
- `app/rupa/stage.ts` hanya boleh diimpor secara dinamis supaya Three.js tidak ikut bundel awal.
- Isi portofolio anggota harus benar. Jangan mengarang pengalaman atau proyek, dan jangan menulis nomor telepon atau alamat rumah.

## Alur Git
- Remote: `natannielz/rupa` di GitHub (public). PR ditujukan ke `main`.
- Merge ke `main` tidak men-deploy apa pun. VPS masih menjalankan versi lama yang memakai server Node; cara memasang versi statis belum diputuskan. Jangan tulis alamat server, email, atau isi `.env` di repo.
