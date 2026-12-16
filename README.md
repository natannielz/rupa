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

Rupa adalah web portofolio kelompok untuk mata kuliah UI Lanjut. Tiap anggota punya halamannya sendiri yang berisi foto, penjelasan diri, proyek, dan pengalaman. Web ini hanya front end: tidak ada login, server, atau database. Isi ditulis di file anggota lalu dibangun menjadi HTML statis, sedangkan daftar repo diambil langsung dari GitHub API di browser.

Tempat setiap syarat Tugas Besar dikerjakan ada di [docs/tugas-besar.md](docs/tugas-besar.md).

## Fitur utama

- **Beranda**: bagian atasnya satu layar penuh, tempat 280 lembar kertas 3D menulis nama anggota bergantian. Menyorot satu nama menahan animasi di nama itu, dan ada tombol jeda. Saat digulir, kertasnya berhamburan, lalu muncul perkenalan tim, tiga proyek dari Showcase, dan ajakan ke Kontak.
- **Tim**: enam punggung buku berwarna yang terbuka saat disorot. Tiap anggota diwakili hewan kertasnya sampai fotonya diisi. Di bawahnya ada skenario pengunjung untuk tiap halaman anggota.
- **Showcase**: proyek kelompok dengan pencarian, filter kategori, dan lihat cepat. Tab kedua menampilkan repo GitHub tiap anggota.
- **Detail**: satu halaman untuk tiap proyek, dengan tab dan data terbaru dari GitHub.
- **Kontak**: form dengan pemeriksaan isian dan konfirmasi. Pesan dikirim sebagai issue di GitHub.
- **Halaman anggota**: `/p/<nama>`, tiap orang punya desain sendiri di dalam kerangka yang sama.
- **Halaman Yonathan**: papan jepit 3D yang lembarannya terbalik mengikuti gulir, versi ringan untuk HP, pensil yang mencentang daftar fitur, klip dan pin yang tersapu saat kertas dibalik, burung hantu kertas, dan musik dengan tombol putar dan jeda.
- **Anggota terdaftar otomatis**: file data di `app/anggota` langsung muncul di beranda.
- **Animasi mengikuti gulir**: gambar proyek tertarik keluar dari bingkainya dan miring mengikuti kursor, dan tiap halaman anggota punya gerak sendiri. Gerak yang berjalan terus di halaman anggota bisa dijeda. Dibuat dengan CSS; browser yang belum mendukung menampilkan halaman tanpa gerak itu.
- **Aksesibilitas**: mode kurangi gerak dihormati, isi tetap terbaca tanpa WebGL, musik baru berbunyi setelah tombolnya ditekan.

## Status singkat

Portofolio Yonathan sudah terisi, kecuali foto. Rayhan, Charles, Fahry, Farhan, dan Fathir sudah punya halaman template yang menunggu diisi. Lihat [Peta jalan](#peta-jalan).

## Mengisi portofoliomu

| Anggota | Isi | Tampilan | Gaya awal |
|---|---|---|---|
| M Rayhan Garci | `app/anggota/rayhan.ts` | `app/desain/rayhan.vue` | Laut dengan paus kertas yang berenang di antara gelombang |
| Charles Prayoga | `app/anggota/charles.ts` | `app/desain/charles.vue` | Galeri seni yang digeser ke samping, ditemani flamingo kertas yang berjalan |
| Fahry | `app/anggota/fahry.ts` | `app/desain/fahry.vue` | Poster singa kertas dengan sinar berputar |
| Farhan | `app/anggota/farhan.ts` | `app/desain/farhan.vue` | Papan widget dengan jam dan gajah kertas |
| Fathir | `app/anggota/fathir.ts` | `app/desain/fathir.vue` | Layar terbelah dengan daftar isi dan rubah kertas yang ganti pose di tiap bagian |

1. Buat branch, misalnya `feat/portofolio-fahry`.
2. Taruh foto dan gambar proyek di `public/anggota/fahry/`. Foto paling pas berbentuk tegak 4:5. Usahakan di bawah 300 KB.
3. Isi file data. Contoh tiap bagian ada di komentarnya. Kotak bergaris putus di halaman hilang sendiri setelah bagiannya terisi.
4. Isi `github` dengan username-mu supaya repo-mu tampil. Kalau hanya sebagian yang boleh tampil, tulis namanya di `repos`. Fork dan repo yang namanya berisi NIM tidak ditampilkan.
5. Ubah file tampilan sesukamu. Desain yang ada hanya titik awal. Pertahankan prop `p`, emit `lihat`, dan slot `repo`.
6. Hapus baris `draft: true`, lalu jalankan `npm run dev` untuk melihat hasilnya dan `npm test` untuk memeriksa isinya.
7. Buat PR ke `main`.

Contoh yang sudah terisi: [app/anggota/yonathan.ts](app/anggota/yonathan.ts). Anggota baru membutuhkan dua file dengan nama yang sama, satu di tiap folder itu.

Repo ini public, jadi jangan menulis nomor telepon, alamat rumah, atau data lain yang tidak ingin dilihat umum.

## Tech stack & bahasa

| Lapisan | Teknologi | Versi | Kegunaan |
|---|---|---|---|
| Frontend | Nuxt, Vue | 4.7, 3.5 | Halaman dan pembuatan HTML statis |
| API | GitHub REST API | | Repo publik tiap anggota, tanpa kunci |
| 3D | Three.js | 0.187.0 | Dinding kertas dan papan jepit, dimuat setelah halaman terbaca |
| Huruf | Mona Sans Variable | 5.x (Fontsource) | Lebar dan tebalnya berbeda di tiap halaman |
| Testing | `node:test` | bawaan Node | Bentuk 3D, data anggota, filter, pembacaan API, dan form |
| CI | GitHub Actions | | Typecheck, build, tes |

## Arsitektur

```mermaid
flowchart LR
  F[app/anggota/nama.ts] --> C[usePortofolio]
  C --> B[npm run build]
  G[public/anggota/nama/] --> B
  B --> H[HTML statis di .output/public]
  H --> P[Pengunjung]
  H -. dimuat belakangan .-> T[Objek 3D Three.js]
  A[GitHub API] -. dari browser .-> H
```

## Alur utama

```mermaid
flowchart LR
  L[Beranda] --> S[Showcase] --> D[Detail proyek]
  L --> H["/p/nama: halaman anggota"]
  T[Tim] --> H
  H --> D
  D --> H
  K[Kontak] --> G[Issue di GitHub]
```

## Model data

Satu file per anggota dengan bentuk `Anggota` di [shared/portfolio.ts](shared/portfolio.ts).

## Tangkapan layar

![Beranda](docs/gambar/beranda.png)
![Perkenalan tim di Beranda](docs/gambar/beranda-gulir.png)
![Halaman Yonathan](docs/gambar/yonathan.png)
![Tim](docs/gambar/tim.png)
![Skenario pengunjung di Tim](docs/gambar/tim-skenario.png)
![Showcase](docs/gambar/showcase.png)
![Detail proyek](docs/gambar/proyek.png)
![Kontak](docs/gambar/kontak.png)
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

Situs ini terpasang di VPS sebagai file statis di `/var/www/rupa` dan disajikan oleh Caddy, tanpa server Node. Untuk memperbaruinya, jalankan build lalu kirim hasilnya dari Git Bash (ganti `<key>` dan `<server>`):

```bash
tar -C .output/public -czf - . | ssh -i <key> root@<server> 'set -e; cd /var/www; rm -rf rupa.baru; mkdir rupa.baru; tar -xzf - -C rupa.baru --no-same-owner; chmod -R u=rwX,go=rX rupa.baru; test -s rupa.baru/index.html; rm -rf rupa.lama; mv rupa rupa.lama; mv rupa.baru rupa'
```

Versi sebelumnya tersimpan di `/var/www/rupa.lama`. Caddy tidak perlu dimuat ulang.

## Struktur folder

| Folder | Isi |
|---|---|
| `app/anggota` | Isi portofolio, satu file per anggota |
| `public/anggota` | Foto dan gambar proyek, satu folder per anggota |
| `app/pages` | Beranda, Tim, Showcase, Detail, Kontak, dan kerangka halaman anggota |
| `app/desain` | Tampilan halaman, satu file per anggota |
| `app/composables` | Satu sumber data, filter, dan pengambilan GitHub API |
| `app/components` | Menu, kartu, tab, modal, daftar repo, kanvas 3D, dan tombol musik |
| `app/rupa` | Bentuk, adegan, mesin 3D, papan jepit, dan musik |
| `shared` | Tipe data anggota, pilihan bentuk dan warna |
| `scripts` | Pembuat storyboard |
| `test` | Tes bentuk 3D, data anggota, filter, API, dan form |

## Pemeriksaan & CI

`npm run typecheck`, `npm run build`, `npm test`. Ketiganya berjalan otomatis di setiap pull request.

## Alur kerja Git

Branch `feat/`, `fix/`, atau `docs/`, lalu PR ke `main`. Belum ada deploy otomatis.

## Peta jalan

- **Selesai**: halaman wajib Tugas Besar, GitHub API, beranda yang bisa digulir, skenario pengunjung tiap anggota, portofolio Yonathan (tanpa foto), template untuk lima anggota lain, pemasangan di VPS.
- **Berikutnya**: foto Yonathan, isi portofolio anggota lain.

## Keterbatasan & catatan

- GitHub API tanpa login dibatasi 60 permintaan per jam untuk satu jaringan.
- Pesan dari form Kontak bisa dibaca umum dan membutuhkan akun GitHub.
- Mengubah isi berarti mengubah file lalu membangun ulang situs.
- Proyek tanpa gambar tampil sebagai kartu judul di lembaran 3D.
- Gambar proyek Yonathan diambil dari aplikasi yang dijalankan lokal dengan data contoh.
