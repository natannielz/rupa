# Rupa

Web portofolio kelompok untuk mata kuliah UI Lanjut. Front end saja: Nuxt 4 (Vue) yang dibangun jadi HTML statis, dan Three.js. Tidak ada login, server, database, atau API AI. Satu-satunya API adalah GitHub REST API yang dipanggil dari browser.

## Perintah
- `npm run dev`: server lokal di port 3000. Tidak butuh `.env`.
- `npm run typecheck`, `npm run build` (hasil di `.output/public`), `npm test`.
- `npm run storyboard`: buat ulang `docs/storyboard.html`. Jalankan setiap kali `app/rupa/shapes.ts` atau `app/rupa/scenes.ts` berubah.

## Aturan proyek
- Semua data lewat `app/composables/usePortofolio.ts`: anggota, proyek, filter, dan GitHub API. Logika murninya ada di `shared/portfolio.ts` dan dites di `test/data.test.ts`.
- Tiap anggota punya dua file bernama sama: isi di `app/anggota/<nama>.ts` dan tampilan di `app/desain/<nama>.vue`, yang dimuat `app/pages/p/[slug].vue`. Kontraknya: prop `p`, emit `lihat`, slot `repo`. Gambarnya di `public/anggota/<nama>/`.
- Maskot kertas: `public/anggota/<nama>/maskot.webp` berisi empat frame berjajar dengan latar transparan, diputar oleh `app/components/MaskotKertas.vue`. Rasio satu framenya didaftarkan di `MASKOT` dalam `shared/portfolio.ts`; halaman Tim memakai daftar yang sama.
- Desain tiap anggota sengaja berbeda; jangan disatukan. Isi anggota lain diisi pemiliknya. `draft: true` berarti belum diisi.
- Repo Yonathan yang tampil dipilih di `repos`; jangan menampilkan semuanya.
- Syarat Tugas Besar dan letak pengerjaannya ada di `docs/tugas-besar.md`; perbarui kalau strukturnya berubah.
- Kalau tipe `Anggota` di `shared/portfolio.ts` berubah, sesuaikan juga file di `app/anggota` dan `test/anggota.test.ts`.
- Bentuk ada di `app/rupa/shapes.ts` (fungsi murni), urutan adegan di `app/rupa/scenes.ts`, penggambaran di `app/rupa/stage.ts`. Beranda dan storyboard membaca sumber yang sama. Papan jepit 3D Yonathan ada di `app/rupa/papan.ts`.
- `app/rupa/stage.ts` dan `app/rupa/papan.ts` hanya boleh diimpor secara dinamis supaya Three.js tidak ikut bundel awal.
- Isi portofolio anggota harus benar. Jangan mengarang pengalaman atau proyek, dan jangan menulis nomor telepon atau alamat rumah.

## Alur Git
- Remote: `natannielz/rupa` di GitHub (public). PR ditujukan ke `main`.
- Merge ke `main` tidak men-deploy apa pun. Situs dipasang manual ke VPS sebagai file statis di `/var/www/rupa` (Caddy); perintahnya ada di README bagian "Memasang situs". Pemasangan selalu minta persetujuan dulu. Jangan tulis alamat server, email, atau isi `.env` di repo.
