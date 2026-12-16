<div align="center">
<img src="public/icon.svg" width="72" alt="">

# Rupa

Portofolio kelompok yang dibuka oleh objek 3D dari lembaran kertas.

![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat&logo=typescript&logoColor=white)

[![Nuxt](https://img.shields.io/badge/Nuxt-4.7-00DC82?style=flat&logo=nuxt&logoColor=white)](https://nuxt.com)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?style=flat&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Node.js](https://img.shields.io/badge/Node.js-24+-5FA04E?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org)
</div>

## Tentang proyek

Rupa adalah web portofolio kelompok untuk mata kuliah UI Lanjut. Tiap anggota punya halamannya sendiri yang berisi foto, penjelasan diri, proyek, dan pengalaman. Web ini hanya front end: tidak ada login, server, atau database. Semua isi ditulis di file anggota, lalu dibangun menjadi HTML statis.

## Fitur utama

- **Beranda**: satu layar penuh tanpa gulir. 280 lembar kertas 3D menulis nama anggota bergantian, dengan warna masing-masing. Menyorot satu nama menahan animasi di nama itu, dan ada tombol jeda.
- **Halaman anggota**: `/p/<nama>`, tiap orang punya desain sendiri.
- **Halaman Yonathan**: papan jepit 3D yang lembarannya terbalik mengikuti gulir, satu bagian dan satu halaman untuk tiap proyek, dan musik yang dibuat langsung oleh browser.
- **Anggota terdaftar otomatis**: file data di `app/anggota` langsung muncul di beranda.
- **Aksesibilitas**: mode kurangi gerak dihormati, isi tetap terbaca tanpa WebGL, musik baru berbunyi setelah tombolnya ditekan.

## Status singkat

Portofolio Yonathan sudah terisi, kecuali foto. Rayhan, Charles, Fahry, Farhan, dan Fathir sudah punya halaman template yang menunggu diisi. Lihat [Peta jalan](#peta-jalan).

## Mengisi portofoliomu

| Anggota | Isi | Tampilan | Gaya awal |
|---|---|---|---|
| M Rayhan Garci | `app/anggota/rayhan.ts` | `app/pages/p/rayhan.vue` | Nama raksasa, isi tiga kolom |
| Charles Prayoga | `app/anggota/charles.ts` | `app/pages/p/charles.vue` | Pameran yang digeser ke samping |
| Fahry | `app/anggota/fahry.ts` | `app/pages/p/fahry.vue` | Poster di tengah dengan foto bulat |
| Farhan | `app/anggota/farhan.ts` | `app/pages/p/farhan.vue` | Papan mosaik |
| Fathir | `app/anggota/fathir.ts` | `app/pages/p/fathir.vue` | Layar terbelah |

1. Buat branch, misalnya `feat/portofolio-fahry`.
2. Taruh foto dan gambar proyek di `public/anggota/fahry/`. Foto paling pas berbentuk tegak 4:5. Usahakan di bawah 300 KB.
3. Isi file data. Contoh tiap bagian ada di komentarnya. Kotak bergaris putus di halaman hilang sendiri setelah bagiannya terisi.
4. Ubah file tampilan sesukamu. Desain yang ada hanya titik awal.
5. Hapus baris `draft: true`, lalu jalankan `npm run dev` untuk melihat hasilnya dan `npm test` untuk memeriksa isinya.
6. Buat PR ke `main`.

Contoh yang sudah terisi: [app/anggota/yonathan.ts](app/anggota/yonathan.ts). Anggota baru membutuhkan dua file dengan nama yang sama, satu di tiap folder itu.

Repo ini public, jadi jangan menulis nomor telepon, alamat rumah, atau data lain yang tidak ingin dilihat umum.

## Tech stack & bahasa

| Lapisan | Teknologi | Versi | Kegunaan |
|---|---|---|---|
| Frontend | Nuxt, Vue | 4.7, 3.5 | Halaman dan pembuatan HTML statis |
| 3D | Three.js | 0.187.0 | Dinding kertas dan papan jepit, dimuat setelah halaman terbaca |
| Huruf | Mona Sans Variable | 5.x (Fontsource) | Lebar dan tebalnya berbeda di tiap halaman |
| Testing | `node:test` | bawaan Node | Bentuk 3D dan isi data anggota |
| CI | GitHub Actions | | Typecheck, build, tes |

## Arsitektur

```mermaid
flowchart LR
  F[app/anggota/nama.ts] --> B[npm run build]
  G[public/anggota/nama/] --> B
  B --> H[HTML statis di .output/public]
  H --> P[Pengunjung]
  H -. dimuat belakangan .-> T[Objek 3D Three.js]
```

## Alur utama

```mermaid
flowchart LR
  L[Beranda: nama anggota] --> H["/p/nama: foto, proyek, pengalaman"]
  H --> L
  H --> Y["/p/yonathan/proyek: satu halaman per proyek"]
  H --> K[GitHub dan LinkedIn]
```

## Model data

Satu file per anggota dengan bentuk `Anggota` di [shared/portfolio.ts](shared/portfolio.ts).

## Tangkapan layar

![Beranda](docs/gambar/beranda.png)
![Halaman Yonathan](docs/gambar/yonathan.png)
![Halaman proyek](docs/gambar/proyek.png)
![Lima halaman template](docs/gambar/template.png)

Rancangan animasi per adegan ada di [docs/storyboard.html](docs/storyboard.html). Buka di browser.

## Mulai cepat

Butuh Node.js 24 atau lebih baru.

```bash
npm install
npm run dev
```

### Memasang situs

`npm run build` menghasilkan folder `.output/public` yang bisa dipasang di hosting statis mana pun.

VPS masih menjalankan versi lama yang memakai login. Jangan jalankan perintah pembaruan yang lama di sana (`git pull`, build, lalu `systemctl restart rupa`): versi ini tidak punya server Node, jadi layanannya akan mati. Cara memasang versi baru belum diputuskan.

## Struktur folder

| Folder | Isi |
|---|---|
| `app/anggota` | Isi portofolio, satu file per anggota |
| `public/anggota` | Foto dan gambar proyek, satu folder per anggota |
| `app/pages` | Beranda, dan satu halaman per anggota di `p/` |
| `app/components` | Kanvas 3D, foto, tombol musik, dan kotak isian |
| `app/rupa` | Bentuk, adegan, mesin 3D, papan jepit, dan musik |
| `shared` | Tipe data anggota, pilihan bentuk dan warna |
| `scripts` | Pembuat storyboard |
| `test` | Tes bentuk 3D dan isi data anggota |

## Pemeriksaan & CI

`npm run typecheck`, `npm run build`, `npm test`. Ketiganya berjalan otomatis di setiap pull request.

## Alur kerja Git

Branch `feat/`, `fix/`, atau `docs/`, lalu PR ke `main`. Belum ada deploy otomatis.

## Peta jalan

- **Selesai**: beranda satu layar, portofolio Yonathan (tanpa foto), template untuk lima anggota lain.
- **Berikutnya**: foto Yonathan, isi portofolio anggota lain, pemasangan di VPS.

## Keterbatasan & catatan

- Mengubah isi berarti mengubah file lalu membangun ulang situs.
- Proyek tanpa gambar tampil sebagai kartu judul di lembaran 3D.
- Gambar proyek Yonathan diambil dari aplikasi yang dijalankan lokal dengan data contoh.
